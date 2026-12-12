import type { Dish } from './dish';

function reply(body: unknown, status = 200, cookie?: string) {
  const headers = new Headers({ 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' });
  if (cookie) headers.set('Set-Cookie', cookie);
  return Response.json(body, { status, headers });
}

async function digest(value: string) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('');
}

// One row per slot. Capacity and a per-slot burst limit are checked in the write,
// not in an earlier read. Always allow the owner to cancel, even at the limit.
const claim = `UPDATE dishes SET nickname = ?1, owner_hash = ?2, version = version + 1,
  claims = CASE WHEN window_start <= unixepoch()-60 THEN 1 ELSE claims+1 END,
  window_start = CASE WHEN window_start <= unixepoch()-60 THEN unixepoch() ELSE window_start END
  WHERE id = ?3 AND nickname IS NULL AND version = ?4
  AND (claims < 8 OR window_start <= unixepoch()-60) RETURNING id`;

async function handle(request: Request, db: D1Database) {
  const url = new URL(request.url);
  const secure = url.protocol === 'https:';
  if (!secure && !['localhost', '127.0.0.1', '[::1]'].includes(url.hostname)) return reply({}, 403);
  const key = secure ? '__Host-potluck' : 'potluck_local';
  const token = request.headers.get('Cookie')?.split(';').map(c => c.trim())
    .find(c => c.startsWith(`${key}=`))?.slice(key.length + 1);
  const existing = token && /^[a-f0-9]{64}$/.test(token) ? token : undefined;
  if (request.method === 'GET' && url.pathname === '/api/dishes') {
    const id = existing ?? (crypto.randomUUID() + crypto.randomUUID()).replaceAll('-', '');
    const cookie = `${key}=${id}; Path=/; Max-Age=2592000; HttpOnly; SameSite=Strict${secure ? '; Secure' : ''}`;
    const rows = await db.prepare(`SELECT id, dish, nickname, version, owner_hash = ? AS mine
      FROM dishes ORDER BY rowid LIMIT 100`).bind(await digest(id)).all<Dish>();
    return reply(rows.results.map(row => ({...row, mine: Boolean(row.mine)})), 200, existing ? undefined : cookie);
  }
  const route = /^\/api\/dishes\/([a-z-]{1,32})$/.exec(url.pathname);
  if (!route || !['POST', 'DELETE'].includes(request.method)) return reply({}, 404);
  if (!existing || request.headers.get('Origin') !== url.origin) return reply({}, 403);
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reply({}, 415);
  const length = Number(request.headers.get('Content-Length'));
  if (!length || length > 1024 || request.headers.has('Content-Encoding')) return reply({}, 413);
  const data = await request.json<{nickname?: string; version: number}>().catch(() => null);
  if (!data || !Number.isSafeInteger(data.version) || data.version < 0) return reply({}, 400);
  const owner = await digest(existing);
  if (request.method === 'DELETE') {
    const removed = await db.prepare(`UPDATE dishes SET nickname=NULL, owner_hash=NULL, version=version+1
      WHERE id=? AND owner_hash=? AND version=? RETURNING id`).bind(route[1], owner, data.version).first();
    return removed ? reply({result:'cancelled'}) : reply({}, 403);
  }
  const name = typeof data.nickname === 'string' ? data.nickname.trim() : '';
  if (!name || name.length > 24 || /[\p{Cc}\p{Cf}]/u.test(name)) return reply({}, 400);
  const won = await db.prepare(claim).bind(name, owner, route[1], data.version).first();
  if (won) return reply({result:'claimed'}, 201);
  const slot = await db.prepare('SELECT nickname IS NOT NULL AS taken, version FROM dishes WHERE id=?')
    .bind(route[1]).first<{taken:number; version:number}>();
  if (!slot) return reply({}, 404);
  // A normal race is a domain outcome, not an HTTP transport failure.
  return reply({result: slot.taken ? 'taken' : slot.version !== data.version ? 'changed' : 'busy'});
}

export default {
  async fetch(request, env) {
    try { return await handle(request, env.DB); }
    catch { return reply({error:'Board unavailable. Refresh before trying again.'}, 503); }
  }
} satisfies ExportedHandler<Env>;
