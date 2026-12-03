/**
 * Máy chủ đồng bộ "Đã có" của Petit Helper (Cloudflare Worker + D1).
 *
 * Không có tài khoản, không lưu email / tên: mỗi người giữ một MÃ ĐỒNG BỘ bí mật (12 ký tự).
 * Ai có mã thì đọc / ghi được danh sách gắn với mã đó.
 *
 *   POST /v1/ma            { items: string[] }            → tạo mã mới  → { code, items, updatedAt }
 *   GET  /v1/ma/:code                                       → { code, items, updatedAt } | 404
 *   PUT  /v1/ma/:code      { items: string[] }            → ghi đè      → { code, items, updatedAt } | 404
 *
 * items: khoá món đã có, dạng "noi-that:Floradise Arch" (xem src/lib/collected.ts).
 *
 * Góp ý công khai: /v1/gop-y — xem src/gop-y.js. Code game ghi tay: /v1/code — xem src/code-tay.js.
 */
import { handleFeedback } from './gop-y.js';
import { handleCodes } from './code-tay.js';

const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ'; // bỏ 0/O, 1/I/L cho dễ đọc
const CODE_LEN = 12;
const MAX_BODY = 512 * 1024;
const MAX_ITEMS = 20000;
const MAX_ITEM_LEN = 300;

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') ?? '';
    const cors = corsHeaders(origin, env);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (origin && !cors['Access-Control-Allow-Origin']) return json({ error: 'origin' }, 403, cors);

    const url = new URL(req.url);
    const fb = /^\/v1\/gop-y(?:\/([a-z0-9-]+))?\/?$/.exec(url.pathname);
    if (fb) {
      try {
        return await handleFeedback(req, env, fb[1], url, (data, status) => json(data, status, cors));
      } catch (e) {
        console.error(e);
        return json({ error: 'server' }, 500, cors);
      }
    }
    const cm = /^\/v1\/code(?:\/(.+?))?\/?$/.exec(url.pathname);
    if (cm) {
      try {
        return await handleCodes(req, env, cm[1], (data, status) => json(data, status, cors));
      } catch (e) {
        console.error(e);
        return json({ error: 'server' }, 500, cors);
      }
    }
    const m = /^\/v1\/ma(?:\/([A-Za-z0-9-]+))?\/?$/.exec(url.pathname);
    if (!m) return json({ error: 'not_found' }, 404, cors);

    try {
      if (!m[1] && req.method === 'POST') {
        const items = await readItems(req);
        if (!items) return json({ error: 'bad_body' }, 400, cors);
        const now = Date.now();
        for (let i = 0; i < 5; i++) {
          const code = newCode();
          const r = await env.DB.prepare('INSERT OR IGNORE INTO ma (code, items, updated_at, created_at) VALUES (?1, ?2, ?3, ?3)')
            .bind(code, JSON.stringify(items), now).run();
          if (r.meta.changes === 1) return json({ code, items, updatedAt: now }, 201, cors);
        }
        return json({ error: 'busy' }, 503, cors);
      }

      const code = m[1] && normalize(m[1]);
      if (!code) return json({ error: 'bad_code' }, 400, cors);

      if (req.method === 'GET') {
        const row = await env.DB.prepare('SELECT items, updated_at FROM ma WHERE code = ?1').bind(code).first();
        if (!row) return json({ error: 'not_found' }, 404, cors);
        return json({ code, items: JSON.parse(row.items), updatedAt: row.updated_at }, 200, cors);
      }

      if (req.method === 'PUT') {
        const items = await readItems(req);
        if (!items) return json({ error: 'bad_body' }, 400, cors);
        const now = Date.now();
        const r = await env.DB.prepare('UPDATE ma SET items = ?2, updated_at = ?3 WHERE code = ?1')
          .bind(code, JSON.stringify(items), now).run();
        if (r.meta.changes !== 1) return json({ error: 'not_found' }, 404, cors);
        return json({ code, items, updatedAt: now }, 200, cors);
      }

      return json({ error: 'method' }, 405, cors);
    } catch (e) {
      console.error(e);
      return json({ error: 'server' }, 500, cors);
    }
  },
};

/** Mã nhập tay: bỏ gạch / khoảng trắng, viết hoa; đúng 12 ký tự trong bảng chữ. */
function normalize(s) {
  const c = s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length !== CODE_LEN) return null;
  for (const ch of c) if (!ALPHABET.includes(ch)) return null;
  return c;
}

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(CODE_LEN * 2));
  let out = '';
  // Bỏ byte >= 248 (31 * 8) để mọi chữ có xác suất như nhau
  for (const b of bytes) {
    if (b >= 248) continue;
    out += ALPHABET[b % ALPHABET.length];
    if (out.length === CODE_LEN) return out;
  }
  return newCode();
}

async function readItems(req) {
  const len = Number(req.headers.get('Content-Length') ?? 0);
  if (len > MAX_BODY) return null;
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  let body;
  try { body = JSON.parse(text); } catch { return null; }
  const items = body?.items;
  if (!Array.isArray(items) || items.length > MAX_ITEMS) return null;
  if (!items.every((x) => typeof x === 'string' && x.length > 0 && x.length <= MAX_ITEM_LEN)) return null;
  return [...new Set(items)];
}

function corsHeaders(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS ?? '').split(',').map((s) => s.trim()).filter(Boolean);
  const ok = allowed.includes(origin) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  const h = {
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
  if (ok) h['Access-Control-Allow-Origin'] = origin;
  return h;
}

function json(data, status, headers) {
  return new Response(JSON.stringify(data), { status, headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
}
