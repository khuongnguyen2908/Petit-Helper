/**
 * Góp ý công khai của Petit Helper (trang #/gop-y). Ai cũng đọc được; người làm web ẩn / trả lời bằng mật khẩu quản lý.
 *
 *   GET   /v1/gop-y?truoc=<id>      → { items: Feedback[], more }   30 góp ý mới nhất (cũ hơn id nếu có truoc)
 *   POST  /v1/gop-y                 { name, kind, body, about?, web? } → 201 { item }  | 400 { error, field } | 429 { error }
 *   POST  /v1/gop-y/quan-ly         (kiểm mật khẩu) → 200 | 401
 *   PATCH /v1/gop-y/<id>            { hidden?: boolean, reply?: string | null } → { item }   (cần mật khẩu)
 *
 * Mật khẩu quản lý: header "Authorization: Bearer <mật khẩu>", so với secret ADMIN_KEY (`npx wrangler secret put ADMIN_KEY`).
 * Có mật khẩu thì GET trả cả góp ý đã ẩn (hidden: true).
 * Không lưu IP thật: chỉ lưu SHA-256(IP + ADMIN_KEY) để đếm số lần gửi.
 */

export const KINDS = ['gop-y', 'loi', 'du-lieu', 'khac'];
const MAX_NAME = 30;
const MAX_TEXT = 2000;
const MAX_ABOUT = 200;
const PAGE = 30;
const PER_HOUR = 5;      // mỗi máy (IP) tối đa 5 góp ý / giờ
const PER_DAY = 300;     // cả web tối đa 300 góp ý / ngày
const MAX_REQ = 16 * 1024;

export async function handleFeedback(req, env, sub, url, reply) {
  const admin = await isAdmin(req, env);

  if (!sub && req.method === 'GET') {
    const before = Number(url.searchParams.get('truoc')) || Number.MAX_SAFE_INTEGER;
    const rows = await env.DB.prepare(
      `SELECT * FROM gop_y WHERE id < ?1 ${admin ? '' : 'AND hidden = 0'} ORDER BY id DESC LIMIT ?2`,
    ).bind(before, PAGE + 1).all();
    const list = rows.results ?? [];
    return reply({ items: list.slice(0, PAGE).map(out), more: list.length > PAGE }, 200);
  }

  if (!sub && req.method === 'POST') {
    const body = await readJson(req);
    if (!body) return reply({ error: 'bad_body' }, 400);
    const name = clean(body.name, true);
    const text = clean(body.body, false);
    const kind = KINDS.includes(body.kind) ? body.kind : null;
    const about = typeof body.about === 'string' && /^[a-z-]+\/.+/.test(body.about) && len(body.about) <= MAX_ABOUT ? clean(body.about, true) : null;
    if (!name || len(name) > MAX_NAME) return reply({ error: 'bad_name', field: 'name' }, 400);
    if (!text || len(text) > MAX_TEXT) return reply({ error: 'bad_text', field: 'body' }, 400);
    if (!kind) return reply({ error: 'bad_kind', field: 'kind' }, 400);
    // Ô bẫy bot (ẩn với người thật): có chữ thì giả vờ nhận nhưng không lưu
    if (typeof body.web === 'string' && body.web.trim()) return reply({ item: null }, 201);

    const now = Date.now();
    const ip = req.headers.get('CF-Connecting-IP') ?? 'local';
    const ipHash = await sha256(`${ip}|${env.ADMIN_KEY ?? 'petit-helper'}`);
    const recent = await env.DB.prepare('SELECT COUNT(*) AS n FROM gop_y WHERE ip_hash = ?1 AND created_at > ?2').bind(ipHash, now - 3600_000).first();
    if (recent.n >= PER_HOUR) return reply({ error: 'rate_hour' }, 429);
    const today = await env.DB.prepare('SELECT COUNT(*) AS n FROM gop_y WHERE created_at > ?1').bind(now - 86400_000).first();
    if (today.n >= PER_DAY) return reply({ error: 'rate_day' }, 429);

    const row = await env.DB.prepare(
      'INSERT INTO gop_y (name, kind, body, about, created_at, ip_hash) VALUES (?1, ?2, ?3, ?4, ?5, ?6) RETURNING *',
    ).bind(name, kind, text, about, now, ipHash).first();
    return reply({ item: out(row) }, 201);
  }

  if (sub === 'quan-ly' && req.method === 'POST') {
    return admin ? reply({ ok: true }, 200) : reply({ error: 'unauthorized' }, 401);
  }

  const id = Number(sub);
  if (sub && Number.isInteger(id) && id > 0 && req.method === 'PATCH') {
    if (!admin) return reply({ error: 'unauthorized' }, 401);
    const body = await readJson(req);
    if (!body) return reply({ error: 'bad_body' }, 400);
    const sets = [];
    const args = [];
    if (typeof body.hidden === 'boolean') { sets.push(`hidden = ?${args.length + 2}`); args.push(body.hidden ? 1 : 0); }
    if ('reply' in body) {
      const r = body.reply === null ? null : clean(body.reply, false);
      if (r && len(r) > MAX_TEXT) return reply({ error: 'bad_text', field: 'reply' }, 400);
      sets.push(`reply = ?${args.length + 2}`); args.push(r || null);
      sets.push(`reply_at = ?${args.length + 2}`); args.push(r ? Date.now() : null);
    }
    if (!sets.length) return reply({ error: 'bad_body' }, 400);
    const row = await env.DB.prepare(`UPDATE gop_y SET ${sets.join(', ')} WHERE id = ?1 RETURNING *`).bind(id, ...args).first();
    if (!row) return reply({ error: 'not_found' }, 404);
    return reply({ item: out(row) }, 200);
  }

  return reply({ error: 'not_found' }, 404);
}

/** Dòng trong bảng → dữ liệu gửi cho web (không gửi ip_hash). */
function out(r) {
  return {
    id: r.id, name: r.name, kind: r.kind, body: r.body, about: r.about ?? null, createdAt: r.created_at,
    reply: r.reply ?? null, replyAt: r.reply_at ?? null, ...(r.hidden ? { hidden: true } : {}),
  };
}

export const len = (s) => [...s].length;

/** Bỏ ký tự điều khiển; oneLine: gộp khoảng trắng thành một dòng; còn lại giữ xuống dòng (tối đa 1 dòng trống liền nhau). */
export function clean(v, oneLine) {
  if (typeof v !== 'string') return '';
  let s = v.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000B-\u001F\u007F​-‏‪-‮⁦-⁩]/g, '');
  s = oneLine ? s.replace(/\s+/g, ' ') : s.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n');
  return s.trim();
}

export async function readJson(req) {
  if (Number(req.headers.get('Content-Length') ?? 0) > MAX_REQ) return null;
  const text = await req.text();
  if (text.length > MAX_REQ) return null;
  try {
    const v = JSON.parse(text);
    return v && typeof v === 'object' && !Array.isArray(v) ? v : null;
  } catch { return null; }
}

async function sha256(s) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

export async function isAdmin(req, env) {
  const key = env.ADMIN_KEY;
  const m = /^Bearer (.+)$/.exec(req.headers.get('Authorization') ?? '');
  if (!key || !m) return false;
  // So sánh mã băm (cùng độ dài) bằng hàm chống đo thời gian
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([m[1], key].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))));
  return crypto.subtle.timingSafeEqual(a, b);
}
