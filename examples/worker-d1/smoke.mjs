// Isolated local Wrangler + D1 acceptance. Does not read an existing app database.
import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, rm, mkdir } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { once } from 'node:events';
import { setTimeout as pause } from 'node:timers/promises';
import assert from 'node:assert/strict';

const temp = await mkdtemp(join(tmpdir(), 'board-'));
const cli = resolve('node_modules/wrangler/bin/wrangler.js');
const listen = createServer();
listen.listen(0, '127.0.0.1');
await once(listen, 'listening');
const { port } = listen.address();
await new Promise(done => listen.close(done));
const url = `http://127.0.0.1:${port}`;
const env = { ...process.env, WRANGLER_SEND_METRICS: 'false', WRANGLER_REGISTRY_PATH: join(temp, 'registry') };
const state = ['--persist-to', join(temp, 'state')];
let server, browser;
const errors = [];
async function start() {
  server = spawn(process.execPath, [cli, 'dev', '--local', '--ip', '127.0.0.1', '--port', String(port),
    '--inspector-port', '0', ...state], { env, stdio: ['ignore', 'inherit', 'inherit'] });
  for (let i = 0; i < 100 && server.exitCode === null; i++) {
    const res = await fetch(url + '/api/dishes', {signal: AbortSignal.timeout(1000)}).catch(() => null);
    if (res?.ok && (await res.json()).some(d => d.id === 'pie')) return;
    await pause(200);
  }
  throw Error('Local seeded API did not become ready');
}
async function stop() {
  if (!server || server.exitCode !== null || server.signalCode) return;
  const done = once(server, 'exit');
  server.kill('SIGTERM');
  const timer = setTimeout(() => server.kill('SIGKILL'), 8000);
  try { await done; } finally { clearTimeout(timer); }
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
  execFileSync(process.execPath, [cli, 'd1', 'migrations', 'apply', 'DB', '--local', ...state],
    {env, stdio:['ignore','inherit','inherit'], timeout:30000});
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
  assert.equal((await other.request.post(api, { headers, data:{nickname:' '} })).status(), 400);
  assert.equal((await other.request.post(api, { headers, data:{nickname:'x'.repeat(1500)} })).status(), 413);
  await stop();
  await start();
  await owner.reload();
  await cancel.waitFor();
  await cancel.click();
  await owner.getByRole('button', {name:'Bring apple pie'}).waitFor();
  await other.reload();
  await other.getByRole('button', {name:'Bring apple pie'}).waitFor();
  assert.deepEqual(errors, []);
  console.log('PASS: concurrent claim, denial, validation, restart persistence, cancellation, mobile and desktop');
} finally {
  await browser?.close();
  await stop();
  await rm(temp, {recursive:true, force:true});
}
