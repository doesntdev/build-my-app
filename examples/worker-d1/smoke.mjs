// Isolated local Wrangler + D1 acceptance. Does not read an existing app database.
import { chromium } from 'playwright-core';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';

const temp = await mkdtemp(join(tmpdir(), 'board-'));
const cli = resolve('node_modules/wrangler/bin/wrangler.js');
process.env.WRANGLER_SEND_METRICS = 'false';
process.env.WRANGLER_REGISTRY_PATH = join(temp, 'registry');
const { unstable_dev } = await import('wrangler');
const persistTo = join(temp, 'state');
let server, browser, url;
const errors = [];

// Use the pinned Wrangler lifecycle rather than killing a CLI with active watchers.
async function start(port = 0) {
  server = await unstable_dev('worker.ts', {
    config: 'wrangler.json', port, ip:'127.0.0.1', local:true, persistTo,
    experimental: { forceLocal:true, disableDevRegistry:true, disableExperimentalWarning:true }
  });
  if (port) assert.equal(server.port, port);
  url = `http://127.0.0.1:${server.port}`;
  const reply = await fetch(url + '/api/dishes', {signal:AbortSignal.timeout(5000)});
  assert.equal(reply.status, 200);
  assert.equal((await reply.json()).filter(d => d.id === 'pie').length, 1);
}
async function stop() {
  if (server) await server.stop();
  server = undefined;
}
async function guest(width) {
  const p = await browser.newPage({ viewport: { width, height: 860 } });
  p.setDefaultTimeout(6000);
  p.on('pageerror', err => errors.push(err.message));
  p.on('console', msg => { if (['warning', 'error'].includes(msg.type())) errors.push(msg.text()); });
  await p.goto(url);
  await p.getByRole('button', { name: 'Bring apple pie' }).waitFor();
  assert.equal(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
  if (process.env.BOARD_SHOTS) {
    await mkdir(process.env.BOARD_SHOTS, {recursive:true});
    await p.screenshot({path:join(process.env.BOARD_SHOTS, `board-${width}.png`), fullPage:true});
  }
  return p;
}
try {
  execFileSync(process.execPath, [cli, 'd1', 'migrations', 'apply', 'DB', '--local', '--persist-to', persistTo],
    {stdio:['ignore','inherit','inherit'], timeout:30000});
  await start();
  browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath:process.env.CHROME_PATH} : {channel:'chrome'});
  const pages = await Promise.all([guest(320), guest(1280)]);
  const names = ['Sage', 'Rose'];
  const results = await Promise.all(pages.map(async (p,i) => {
    await p.getByLabel('Your nickname').fill(names[i]);
    const reply = p.waitForResponse(r => r.request().method() === 'POST');
    await p.getByRole('button', { name:'Bring apple pie' }).press('Enter');
    return (await reply).json();
  }));
  assert.deepEqual(results.map(r => r.result).sort(), ['claimed','taken']);
  const i = results.findIndex(r => r.result === 'claimed');
  const owner = pages[i], other = pages[1-i];
  const cancel = owner.getByRole('button', { name: 'Cancel apple pie' });
  await cancel.waitFor();
  await other.getByText('Someone else claimed that dish. Pick another.').waitFor();
  assert.equal(await other.getByRole('button', { name:'Cancel apple pie' }).count(), 0);
  const api = url + '/api/dishes/pie';
  const headers = { Origin:url, 'Content-Type':'application/json' };
  const record = (await (await other.request.get(url+'/api/dishes')).json()).find(d => d.id === 'pie');
  assert.equal(record.nickname, names[i]);
  assert.deepEqual(Object.keys(record).sort(), ['dish','id','mine','nickname','version']);
  const data = {version: record.version};
  assert.equal((await other.request.delete(api, { headers, data })).status(), 403);
  assert.equal((await owner.request.delete(api, { headers:{...headers, Origin:'https://other.invalid'}, data })).status(), 403);
  assert.equal((await other.request.post(api, { headers, data:{...data, nickname:' '} })).status(), 400);
  assert.equal((await other.request.post(api, { headers, data:{nickname:'x'.repeat(1500)} })).status(), 413);
  const port = server.port;
  await stop();
  await start(port);
  await owner.reload();
  await cancel.waitFor();
  await cancel.click();
  await owner.getByRole('button', {name:'Bring apple pie'}).waitFor();
  await other.reload();
  await other.getByRole('button', {name:'Bring apple pie'}).waitFor();
  // A retry from a stale tab must not claim the newly reopened slot.
  const stale = await other.request.post(api, {headers, data:{nickname:'Late', version:0}});
  assert.equal((await stale.json()).result, 'changed');
  const reopened = (await (await owner.request.get(url+'/api/dishes')).json()).find(d => d.id === 'pie');
  assert.equal(reopened.nickname, null);
  assert.equal(reopened.version, record.version + 1);
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  await stop();
  await rm(temp, {recursive:true, force:true});
}
console.log('PASS: concurrent claim, denial, validation, restart persistence, cancellation, mobile and desktop');
