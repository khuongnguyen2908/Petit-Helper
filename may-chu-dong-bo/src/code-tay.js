/**
 * Code game ghi tay + ẩn code wiki (trang #/code). Ai cũng đọc được; thêm / sửa / xoá / ẩn cần mật khẩu quản lý (như Góp ý).
 *
 *   GET    /v1/code                  → { items: CodeTay[], hidden: string[] }   (hidden = code wiki bị ẩn)
 *   POST   /v1/code                  { code, rewards?, server?, expires?, source?, notes?, unverified? } → 201 { item } | 409 exists
 *   PATCH  /v1/code/<id>             { …như trên, expired?: boolean } → { item }
 *   DELETE /v1/code/<id>             → { ok: true }
 *   PUT    /v1/code/an/<code>        → ẩn code wiki     { ok: true }
 *   DELETE /v1/code/an/<code>        → hiện lại code wiki
 *
 * rewards: chữ dạng "Lucasprout*60; Mora*10000". expires: "YYYY-MM-DD" (hết hạn 23:59 giờ Việt Nam ngày đó) hoặc null.
 * server: '' (chưa rõ) | A | G | NA | EU | SEA | CN | SAR — giống cách ghi của wiki.
 */
import { isAdmin, clean, readJson, len } from './gop-y.js';

const SERVERS = ['', 'A', 'G', 'NA', 'EU', 'SEA', 'CN', 'SAR'];
const CODE_RE = /^[A-Za-z0-9_-]{3,40}$/;
const MAX_REWARDS = 300;
const MAX_SOURCE = 300;
const MAX_NOTES = 500;

export async function handleCodes(req, env, sub, reply) {
  if (!sub && req.method === 'GET') {
    const [items, hidden] = await Promise.all([
      env.DB.prepare('SELECT * FROM code_tay ORDER BY id DESC').all(),
      env.DB.prepare('SELECT code FROM code_an ORDER BY code').all(),
    ]);
    return reply({ items: (items.results ?? []).map(out), hidden: (hidden.results ?? []).map((r) => r.code) }, 200);
  }

  if (!(await isAdmin(req, env))) return reply({ error: 'unauthorized' }, 401);

  const hide = /^an\/(.+)$/.exec(sub ?? '');
  if (hide) {
    const code = decodeURIComponent(hide[1]);
    if (!CODE_RE.test(code)) return reply({ error: 'bad_code', field: 'code' }, 400);
    if (req.method === 'PUT') {
      await env.DB.prepare('INSERT OR IGNORE INTO code_an (code, created_at) VALUES (?1, ?2)').bind(code, Date.now()).run();
      return reply({ ok: true }, 200);
    }
    if (req.method === 'DELETE') {
      await env.DB.prepare('DELETE FROM code_an WHERE code = ?1').bind(code).run();
      return reply({ ok: true }, 200);
    }
    return reply({ error: 'method' }, 405);
  }

  if (!sub && req.method === 'POST') {
    const body = await readJson(req);
    if (!body) return reply({ error: 'bad_body' }, 400);
    const v = fields(body, true);
    if (v.error) return reply(v, 400);
    const now = Date.now();
    const exists = await env.DB.prepare('SELECT id FROM code_tay WHERE code = ?1 COLLATE NOCASE').bind(v.code).first();
    if (exists) return reply({ error: 'exists', field: 'code' }, 409);
    const row = await env.DB.prepare(
      `INSERT INTO code_tay (code, rewards, server, expires, source, notes, unverified, expired, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, 0, ?8, ?8) RETURNING *`,
    ).bind(v.code, v.rewards ?? null, v.server ?? '', v.expires ?? null, v.source ?? null, v.notes ?? null, v.unverified === false ? 0 : 1, now).first();
    return reply({ item: out(row) }, 201);
  }

  const id = Number(sub);
  if (!sub || !Number.isInteger(id) || id <= 0) return reply({ error: 'not_found' }, 404);

  if (req.method === 'DELETE') {
    const r = await env.DB.prepare('DELETE FROM code_tay WHERE id = ?1').bind(id).run();
    return r.meta.changes ? reply({ ok: true }, 200) : reply({ error: 'not_found' }, 404);
  }

  if (req.method === 'PATCH') {
    const body = await readJson(req);
    if (!body) return reply({ error: 'bad_body' }, 400);
    const v = fields(body, false);
    if (v.error) return reply(v, 400);
    if (v.code) {
      const dup = await env.DB.prepare('SELECT id FROM code_tay WHERE code = ?1 COLLATE NOCASE AND id != ?2').bind(v.code, id).first();
      if (dup) return reply({ error: 'exists', field: 'code' }, 409);
    }
    const cols = { code: v.code, rewards: v.rewards, server: v.server, expires: v.expires, source: v.source, notes: v.notes,
      unverified: v.unverified === undefined ? undefined : v.unverified ? 1 : 0,
      expired: typeof body.expired === 'boolean' ? (body.expired ? 1 : 0) : undefined };
    const sets = [];
    const args = [];
    for (const [k, val] of Object.entries(cols)) {
      if (val === undefined) continue;
      sets.push(`${k} = ?${args.length + 2}`);
      args.push(val);
    }
    if (!sets.length) return reply({ error: 'bad_body' }, 400);
    sets.push(`updated_at = ?${args.length + 2}`);
    args.push(Date.now());
    const row = await env.DB.prepare(`UPDATE code_tay SET ${sets.join(', ')} WHERE id = ?1 RETURNING *`).bind(id, ...args).first();
    if (!row) return reply({ error: 'not_found' }, 404);
    return reply({ item: out(row) }, 200);
  }

  return reply({ error: 'method' }, 405);
}

/**
 * Đọc và kiểm từng trường. needCode: lúc thêm mới bắt buộc có code.
 * Trường không gửi → undefined (giữ nguyên khi sửa); gửi chuỗi rỗng / null → null (xoá).
 */
function fields(b, needCode) {
  const v = {};
  if ('code' in b || needCode) {
    const c = typeof b.code === 'string' ? b.code.trim() : '';
    if (!CODE_RE.test(c)) return { error: 'bad_code', field: 'code' };
    v.code = c;
  }
  for (const [k, max] of [['rewards', MAX_REWARDS], ['source', MAX_SOURCE], ['notes', MAX_NOTES]]) {
    if (!(k in b)) continue;
    if (b[k] === null) { v[k] = null; continue; }
    const s = clean(b[k], true);
    if (len(s) > max) return { error: 'too_long', field: k };
    v[k] = s || null;
  }
  if ('server' in b) {
    if (!SERVERS.includes(b.server)) return { error: 'bad_server', field: 'server' };
    v.server = b.server;
  }
  if ('expires' in b) {
    if (b.expires === null || b.expires === '') v.expires = null;
    else if (typeof b.expires === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(b.expires) && !Number.isNaN(Date.parse(b.expires))) v.expires = b.expires;
    else return { error: 'bad_date', field: 'expires' };
  }
  if ('unverified' in b) v.unverified = !!b.unverified;
  return v;
}

function out(r) {
  return {
    id: r.id, code: r.code, rewards: r.rewards ?? null, server: r.server ?? '', expires: r.expires ?? null,
    source: r.source ?? null, notes: r.notes ?? null, unverified: !!r.unverified, expired: !!r.expired,
    createdAt: r.created_at, updatedAt: r.updated_at,
  };
}
