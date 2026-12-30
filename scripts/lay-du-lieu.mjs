// Lấy dữ liệu từ The Petit Planet Wiki (https://petitplanet.wiki) qua API chính thức của wiki.
// Nội dung wiki: CC BY-NC-SA 4.0 — web dùng dữ liệu này phải ghi nguồn, phi thương mại, cùng giấy phép.
// Chạy: node scripts/lay-du-lieu.mjs   (ghi vào public/data/)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { missing as untranslated } from './chu-can-dich.mjs';
import { writeGiftHints } from './qua-tang.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'public', 'data');
const API = 'https://petitplanet.wiki/api.php';
const UA = 'PetitHelper/1.0 (non-commercial fan site; daily sync of public wiki data)';
const DELAY_MS = 800; // lịch sự với wiki: ~1 yêu cầu / giây

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let requestCount = 0;

async function api(params, tries = 3) {
  const u = new URL(API);
  for (const [k, v] of Object.entries({ ...params, format: 'json', formatversion: '2' })) u.searchParams.set(k, String(v));
  for (let i = 1; i <= tries; i++) {
    await sleep(DELAY_MS);
    requestCount++;
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
      const text = await r.text();
      if (!r.ok || text.trimStart().startsWith('<')) throw new Error(`HTTP ${r.status}: ${text.slice(0, 120)}`);
      const d = JSON.parse(text);
      if (d.error) throw new Error(`API: ${JSON.stringify(d.error).slice(0, 200)}`);
      return d;
    } catch (e) {
      if (i === tries) throw e;
      console.warn(`  thử lại (${i}/${tries}): ${e.message}`);
      await sleep(3000 * i);
    }
  }
}

// ---------- Làm sạch chữ wikitext ----------
const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', times: '×', shy: '', zwj: '', zwnj: '',
  mdash: '—', ndash: '–', hellip: '…', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»',
  middot: '·', bull: '•', deg: '°', hearts: '♥', star: '☆', starf: '★', larr: '←', rarr: '→', uarr: '↑', darr: '↓',
  divide: '÷', plusmn: '±', le: '≤', ge: '≥', copy: '©', reg: '®', trade: '™', eacute: 'é', egrave: 'è', ntilde: 'ñ',
};
export function cleanWiki(s) {
  if (s == null) return s;
  if (typeof s !== 'string') return s;
  let t = s;
  t = t.replace(/\x7f'"`UNIQ--[\s\S]*?-QINU`"'\x7f/g, '');
  t = t.replace(/\[\[Category:[^\]]*\]\]/gi, '');
  // Ghi chú "citation needed" của wiki (vd <span class="cite-template" …>citation needed</span>)
  t = t.replace(/<span[^>]*cite-template[\s\S]*?<\/span>/gi, '').replace(/\[?citation needed\]?/gi, '');
  t = t.replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<ref[\s\S]*?(<\/ref>|\/>)/gi, '');
  t = t.replace(/\{\{[^{}]*\}\}/g, '');
  t = t.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1');
  t = t.replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, '$1');
  t = t.replace(/'''?/g, '');
  t = t.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
  t = t.replace(/&(#?\w+);/g, (m, e) => ENTITIES[e] ?? (e.startsWith('#') ? String.fromCodePoint(parseInt(e.slice(1).replace(/^x/, '0x'))) : m));
  return t.replace(/[ \t]+/g, ' ').trim();
}

/** Lấy tên trang trong [[Liên kết]] đầu tiên (để web dẫn sang trang chi tiết). */
function firstLink(s) {
  const m = typeof s === 'string' && s.match(/\[\[([^\]|#]+)/);
  return m ? m[1].trim() : null;
}

function cleanRow(row, schema) {
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    const type = schema[k]?.type;
    if (type === 'BOOLEAN') { // formatversion=2 trả true / false
      if (v === true) out[k] = true;
      continue;
    }
    if (v === '' || v == null) continue;
    if (Array.isArray(v)) {
      // Wiki tách giá trị theo ";" — có khi cắt đôi một thẻ HTML (ghi chú citation needed); ghép lại, làm sạch rồi tách lại
      const parts = v.some((x) => typeof x === 'string' && /<[^>]*$/.test(x)) ? cleanWiki(v.join(';')).split(';') : v;
      const arr = parts.map(cleanWiki).filter((x) => x !== '' && x != null);
      if (arr.length) out[k] = type === 'INTEGER' ? arr.map(Number) : arr;
    } else if (type === 'INTEGER') {
      const n = Number(v);
      if (!Number.isNaN(n)) out[k] = n;
    } else {
      out[k] = cleanWiki(v);
    }
  }
  return out;
}

// ---------- Bảng dữ liệu (Bucket) ----------
// extra: bảng Bucket của wiki chưa có hết các món đã có trang riêng (vd Quần áo 337 / 683 trang).
// Lấy thêm: trang trong danh mục mà bảng chưa có → đọc khung thông tin {{<template>}} trên trang đó.
// rename: tên tham số trong khung → tên trường trong bảng (khi khác nhau).
const BUCKETS = [
  { file: 'creatures', bucket: 'creatures', title: 'Creatures' },
  { file: 'furniture', bucket: 'furniture', title: 'Furniture',
    extra: { category: 'Furniture', template: 'Furniture Infobox', rename: { score: 'folio_score' } } },
  { file: 'clothing', bucket: 'clothing', title: 'Clothing', extra: { category: 'Clothing Items', template: 'Clothing Infobox' } },
  { file: 'dishes', bucket: 'dishes', title: 'Dishes' },
  { file: 'recipes', bucket: 'recipes', title: 'Recipes' },
  { file: 'items', bucket: 'items', title: 'Items', extra: { category: 'Items', template: 'Item Infobox' } },
  { file: 'sets', bucket: 'sets', title: 'Sets', extra: { category: 'Sets', template: 'Set Infobox' } },
  { file: 'neighbors', bucket: 'neighbors', title: 'Neighbors' },
];

async function fetchSchema(title) {
  const d = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: 'Bucket:' + title });
  return JSON.parse(d.query.pages[0].revisions[0].slots.main.content);
}

async function fetchBucket(name, fields) {
  const rows = [];
  const PAGE = 2000;
  for (let offset = 0; ; offset += PAGE) {
    const sel = ['page_name', ...fields].map((f) => `'${f}'`).join(',');
    const d = await api({ action: 'bucket', query: `bucket('${name}').select(${sel}).limit(${PAGE}).offset(${offset}).run()` });
    if (d.error || !Array.isArray(d.bucket)) throw new Error(`Bucket ${name}: ${JSON.stringify(d.error ?? d).slice(0, 200)}`);
    rows.push(...d.bucket);
    if (d.bucket.length < PAGE) break;
  }
  return rows;
}

async function fetchCategoryMembers(category) {
  const titles = [];
  let cont = {};
  do {
    const d = await api({ action: 'query', list: 'categorymembers', cmtitle: 'Category:' + category, cmnamespace: 0, cmlimit: 500, ...cont });
    titles.push(...d.query.categorymembers.map((m) => m.title));
    cont = d.continue ?? null;
  } while (cont);
  return titles;
}

async function fetchWikitext(titles) {
  const map = {};
  for (let i = 0; i < titles.length; i += 50) {
    const d = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: titles.slice(i, i + 50).join('|') });
    for (const p of d.query.pages) if (p.revisions) map[p.title] = p.revisions[0].slots.main.content;
  }
  return map;
}

/** Đọc tham số của {{Tên khung ...}} trong wikitext (bỏ qua | nằm trong [[ ]] hay {{ }} con). */
export function parseTemplate(text, name) {
  const parts = templateParts(text, name);
  if (!parts) return null;
  const params = {};
  for (const p of parts) {
    const eq = p.indexOf('=');
    if (eq < 0) continue;
    const k = p.slice(0, eq).trim().toLowerCase();
    const v = p.slice(eq + 1).replace(/<!--[\s\S]*?-->/g, '').trim();
    if (k && v) params[k] = v;
  }
  return params;
}

/** Các phần (tách bằng | ngoài cùng) của {{Tên khung ...}} đầu tiên, giữ nguyên chữ. null nếu không có khung. */
export function templateParts(text, name) {
  const m = new RegExp('\\{\\{\\s*' + name.replace(/ /g, '[ _]') + '\\s*(?=[|}])', 'i').exec(text);
  if (!m) return null;
  const parts = [];
  let depth = 0, cur = '';
  for (let i = m.index + m[0].length; i < text.length; i++) {
    const two = text.slice(i, i + 2);
    if (two === '{{' || two === '[[') { depth++; cur += two; i++; continue; }
    if (two === '}}' || two === ']]') {
      if (depth === 0 && two === '}}') { parts.push(cur); break; }
      depth--; cur += two; i++; continue;
    }
    if (text[i] === '|' && depth === 0) { parts.push(cur); cur = ''; continue; }
    cur += text[i];
  }
  return parts.slice(1); // phần đầu là chữ giữa tên khung và dấu | đầu tiên (rỗng)
}

// ---------- Banner (Starsea Call) ----------
/** "2026-12-04 09:00" + "UTC+8" → "2026-12-04T09:00:00+08:00" (null nếu không đọc được). */
function bannerTime(t, offset) {
  const m = /^(\d{4}-\d{2}-\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(t ?? '');
  if (!m) return null;
  const o = /([+-])(\d{1,2})(?::?(\d{2}))?/.exec(offset ?? '') ?? ['', '+', '8', '00'];
  const pad = (n) => String(n ?? 0).padStart(2, '0');
  return `${m[1]}T${pad(m[2])}:${m[3]}:${pad(m[4])}${o[1]}${pad(o[2])}:${pad(o[3])}`;
}

/** Một dòng kiểu "Tên ;; x{{=}}100 ;; note{{=}}{{Color|Stellar|2.000%}}" → { name, x, rate, quality }. */
function dropEntry(part) {
  const [name, ...rest] = part.split(';;').map((s) => s.trim());
  if (!name || name.includes('=')) return null;
  const e = { name: cleanWiki(name) };
  for (const kv of rest) {
    const [k, v = ''] = kv.replace(/\{\{=\}\}/g, '=').split(/=(.*)/s);
    if (k.trim() === 'x') e.x = Number(v) || v.trim();
    if (k.trim() === 'note') {
      const rate = /([\d.]+)\s*%/.exec(v);
      const q = /\{\{\s*Color\s*\|\s*([^|}]+)\|/i.exec(v);
      if (rate) e.rate = rate[1] + '%';
      if (q) e.quality = q[1].trim();
    }
  }
  return e;
}

/** Đọc trang banner thành một dòng dữ liệu. `categoryItems(cat)` lấy món của bảng "… by Category Table|<nhóm>". */
async function bannerFromPage(title, text, categoryItems) {
  const box = parseTemplate(text, 'Starsea Call Infobox') ?? {};
  const section = (head) => {
    const m = new RegExp('=+\\s*' + head + '\\s*=+\\n([\\s\\S]*?)(?=\\n=+[^=\\n]+=+\\s*\\n|$)').exec(text);
    return m ? m[1] : '';
  };
  const rules = section('Starsea Call Rules').split('\n')
    .map((l) => cleanWiki(l.replace(/^[*#:]+\s*/, '')))
    .filter((l) => l && !/^TBA$/i.test(l));
  const quoteParts = templateParts(text, 'quote');
  const drops = (templateParts(text, 'Drop Tables') ?? []).map(dropEntry).filter(Boolean);
  const cat = /\{\{\s*\w+ by Category Table\s*\|\s*([^|}]+)/i.exec(text);
  if (cat) {
    const have = new Set(drops.map((d) => d.name));
    for (const n of await categoryItems(cat[1].trim())) if (!have.has(n)) drops.push({ name: n });
  }
  const shopParts = templateParts(text, 'Shop') ?? [];
  const currency = shopParts.map((p) => /^\s*currency\s*=\s*(.+)/i.exec(p)?.[1].trim()).find(Boolean) ?? null;
  const shop = shopParts.filter((p) => p.includes(';;')).map((p) => {
    const [name, price, limit] = p.split(';;').map((s) => s.trim());
    return { name: cleanWiki(name), price: Number(price) || null, limit: Number(limit) || null };
  });
  const alongside = ['alongside', 'alongside2', 'alongside3'].map((k) => box[k]).filter(Boolean);
  // {{Beta|Final Beta Test}} — banner của bản thử nghiệm, không phải bản chính thức
  const beta = /\{\{\s*Beta\s*\|\s*([^}|]+)/i.exec(text)?.[1].trim() ?? (/\{\{\s*Beta\s*\}\}/i.test(text) ? 'Beta' : null);
  return {
    page_name: title,
    beta,
    name: cleanWiki(box.name ?? title).replace(/\s+\d{4}-\d{2}-\d{2}$/, ''),
    image: box.image ? box.image.replace(/_/g, ' ') : null,
    type: box.type ?? null, // New Curios (banner giới hạn) | Seasonal Goods (banner thường)
    start: bannerTime(box.time_start, box.time_start_offset),
    end: bannerTime(box.time_end, box.time_end_offset),
    alongside,
    announcement: box.announcement?.startsWith('http') ? box.announcement : null,
    quote: quoteParts?.[0] ? cleanWiki(quoteParts[0]) : null,
    rules,
    drops,
    currency,
    shop,
  };
}

/** Biến tham số khung thông tin thành một dòng giống dòng của bảng Bucket. */
function rowFromInfobox(title, params, schema, rename = {}) {
  const raw = { page_name: title };
  for (const [k0, v] of Object.entries(params)) {
    const k = rename[k0] ?? k0;
    const f = schema[k];
    if (!f) continue;
    if (f.type === 'BOOLEAN') raw[k] = !/^(0|no|false)$/i.test(v);
    else if (f.repeated) raw[k] = v.split(';').map((x) => x.trim()).filter(Boolean);
    else raw[k] = v;
  }
  if (typeof raw.size === 'string') raw.size = raw.size.replace(/\s*[xX]\s*/, ' × ');
  return raw;
}

/**
 * Kiểm tên file ảnh trên wiki. Trả về { tên: tên mới } cho file chuyển hướng, { tên: null } cho file không có.
 * File bình thường không nằm trong kết quả.
 */
async function resolveFiles(names) {
  const out = {};
  for (let i = 0; i < names.length; i += 50) {
    const batch = names.slice(i, i + 50);
    const d = await api({ action: 'query', prop: 'imageinfo', iiprop: 'url', redirects: 1, titles: batch.map((n) => 'File:' + n).join('|') });
    const norm = Object.fromEntries((d.query.normalized ?? []).map((x) => [x.to, x.from]));
    // Nhiều tên có thể cùng chuyển về một file (vd "Shrimp Icon" và "Lobster Icon" → "Shrimp & Lobster Icon"): ghi theo từng tên đã hỏi
    const byTitle = Object.fromEntries(d.query.pages.map((p) => [p.title, Array.isArray(p.imageinfo) && p.imageinfo.length > 0]));
    const redirected = new Set();
    for (const r of d.query.redirects ?? []) {
      const name = (norm[r.from] ?? r.from).replace(/^File:/, '');
      redirected.add(r.to);
      out[name] = byTitle[r.to] ? r.to.replace(/^File:/, '') : null;
    }
    for (const p of d.query.pages) {
      if (redirected.has(p.title) && !batch.includes(p.title.replace(/^File:/, ''))) continue;
      const name = (norm[p.title] ?? p.title).replace(/^File:/, '');
      if (!byTitle[p.title]) out[name] = null;
    }
  }
  return out;
}

/**
 * Bảng "Cooking Skill" trên trang wiki "Cooking": dòng "! colspan=… | Danh hiệu" mở một nhóm cấp,
 * dòng "| cấp || EXP lên cấp || EXP cộng dồn || mở khoá (cách bằng <br>)". Trả [{ level, next, total, unlock: [], title }].
 */
function parseCookingSkill(text) {
  const sec = text.split(/^==\s*Cooking Skill\s*==\s*$/m)[1]?.split(/^==[^=]/m)[0] ?? '';
  const out = [];
  let title = '';
  for (const line of sec.split('\n')) {
    const head = /^!\s*colspan[^|]*\|\s*(.+)$/.exec(line);
    if (head) { title = cleanWiki(head[1]).trim(); continue; }
    if (!/^\|\s*\d/.test(line)) continue;
    const cells = line.replace(/^\|/, '').split('||').map((c) => c.trim());
    const num = (c) => (/^\d+$/.test(c) ? Number(c) : null);
    out.push({
      level: Number(cells[0]), next: num(cells[1]), total: num(cells[2]), title,
      unlock: (cells[3] ?? '').split(/<br\s*\/?>/i).map((u) => cleanWiki(u).trim()).filter(Boolean),
    });
  }
  return out;
}

/** { tên trang: tên trang đích } cho các trang là trang chuyển hướng (món đã đổi tên). */
async function fetchRedirects(titles) {
  const out = {};
  for (let i = 0; i < titles.length; i += 50) {
    const d = await api({ action: 'query', redirects: 1, titles: titles.slice(i, i + 50).join('|') });
    const norm = Object.fromEntries((d.query.normalized ?? []).map((x) => [x.to, x.from]));
    for (const r of d.query.redirects ?? []) if (!r.tofragment) out[norm[r.from] ?? r.from] = r.to;
  }
  return out;
}

/** Ảnh đại diện của trang (dùng cho món ăn, hàng xóm… không có trường image). */
async function fetchPageImages(titles) {
  const map = {};
  for (let i = 0; i < titles.length; i += 50) {
    const d = await api({ action: 'query', prop: 'pageimages', piprop: 'name', titles: titles.slice(i, i + 50).join('|') });
    for (const p of d.query.pages) if (p.pageimage) map[p.title] = p.pageimage.replace(/_/g, ' ');
  }
  return map;
}

// ---------- Trang hướng dẫn (nội dung HTML) ----------
// Trang luôn lấy. Ngoài ra script tự lấy thêm các trang mà Trang chủ wiki đang trỏ tới
// (ô "Useful Links", tiêu đề đếm ngược) — wiki thêm trang sự kiện / phiên bản mới thì web tự có.
const GUIDE_PAGES = [
  'Petit Planet', 'Version/1.0', 'Dress Up', 'Creatures', 'Crafting', 'Shop',
  'Luca Arbor', 'Starsea Voyage', 'Loomix Footprints', 'Omni-Gallery', 'Neighbors',
];
// Không lấy: trang tổng rất nặng (Furniture 1,3MB / 822 ảnh, Dish 600KB) mà nội dung đã có ở mục Nội thất, Món ăn của web.
const SKIP_PAGES = ['Furniture', 'Dish'];

/** Các trang mà Trang chủ wiki trỏ tới (ô Useful Links + tiêu đề khung). */
function mainPageLinks(src) {
  const links = [
    ...[...src.matchAll(/\{\{\s*Main Page\/Card[^}]*?\|\s*link\s*=\s*([^|}\n]+)/g)].map((m) => m[1].trim()),
    ...[...src.matchAll(/main-title">\s*\[\[([^\]|#]+)/g)].map((m) => m[1].trim()),
  ];
  return [...new Set(links)].filter((t) => !/^(https?:|File:|Category:|Special:)/i.test(t));
}

function slugify(title) {
  return title.replace(/[\/\\?%*:|"<>]/g, '-').replace(/\s+/g, '_');
}

async function fetchPageInfo(titles) {
  const info = {};
  for (let i = 0; i < titles.length; i += 50) {
    const d = await api({ action: 'query', prop: 'info', titles: titles.slice(i, i + 50).join('|'), redirects: 1 });
    const redirects = Object.fromEntries((d.query.redirects ?? []).map((r) => [r.to, r.from]));
    const normalized = Object.fromEntries((d.query.normalized ?? []).map((r) => [r.to, r.from]));
    for (const p of d.query.pages) {
      if (p.missing) continue;
      const asked = redirects[p.title] ?? normalized[p.title] ?? p.title;
      info[asked] = { title: p.title, lastrevid: p.lastrevid, touched: p.touched };
    }
  }
  return info;
}

async function fetchParsed(title) {
  const d = await api({ action: 'parse', page: title, prop: 'text|displaytitle|revid', disableeditsection: 1, disabletoc: 1, redirects: 1 });
  return { title: d.parse.title, revid: d.parse.revid, html: d.parse.text };
}

// ---------- Đếm ngược (từ Template:Main Page) ----------
async function fetchMainPageSource() {
  const d = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: 'Template:Main Page' });
  return d.query.pages[0].revisions[0].slots.main.content;
}

function parseCountdowns(src) {
  const out = [];
  const re = /main-title">([\s\S]*?)<\/div>[\s\S]*?\{\{Countdown([\s\S]*?)\}\}/g;
  let m;
  while ((m = re.exec(src))) {
    const params = Object.fromEntries([...m[2].matchAll(/\|\s*(\w+)\s*=\s*([^|\n]*)/g)].map((x) => [x[1], x[2].trim()]));
    if (!params.TimeStart) continue;
    const off = (params.TimeStartOffset || 'GMT+0').replace('GMT', '') || '+0';
    const sign = off.startsWith('-') ? '-' : '+';
    const hh = String(Math.abs(parseInt(off, 10)) || 0).padStart(2, '0');
    const iso = params.TimeStart.replace(/\//g, '-').replace(' ', 'T') + `${sign}${hh}:00`;
    out.push({
      title: cleanWiki(m[1]),
      link: firstLink(m[1]),
      event: params.EventName ?? null,
      start: new Date(iso).toISOString(),
      end: params.TimeEnd ? new Date(params.TimeEnd.replace(/\//g, '-').replace(' ', 'T') + `${sign}${hh}:00`).toISOString() : null,
    });
  }
  return out;
}

// ---------- Ghi file ----------
/** Số chữ phải sửa để biến a thành b (Levenshtein). */
function editDistance(a, b) {
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
}
/** Ghi file nếu nội dung đổi. Trả về true nếu có đổi. */
function writeJson(file, data) {
  const text = JSON.stringify(data) + '\n';
  const old = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (old === text) return false;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text);
  return true;
}

async function main() {
  const started = Date.now();
  fs.mkdirSync(path.join(OUT, 'pages'), { recursive: true });
  const oldMeta = readJson(path.join(OUT, 'meta.json'), {});
  const changed = [];
  const warnings = [];
  const counts = {};
  const data = {};

  // 1. Bảng dữ liệu
  for (const b of BUCKETS) {
    const file = path.join(OUT, b.file + '.json');
    const old = readJson(file, []);
    try {
      const schema = await fetchSchema(b.title);
      const fields = Object.keys(schema);
      const raw = await fetchBucket(b.bucket, fields);
      if (b.extra) {
        const have = new Set(raw.map((r) => r.page_name));
        const missing = (await fetchCategoryMembers(b.extra.category)).filter((t) => !have.has(t));
        const texts = await fetchWikitext(missing);
        let added = 0;
        const noBox = [];
        for (const t of missing) {
          const params = texts[t] && parseTemplate(texts[t], b.extra.template);
          if (!params) { noBox.push(t); continue; }
          raw.push(rowFromInfobox(t, params, schema, b.extra.rename));
          added++;
        }
        console.log(`  ${b.file}: thêm ${added} món từ trang riêng (bảng wiki chưa có)` + (noBox.length ? `, ${noBox.length} trang không có khung thông tin` : ''));
      }
      let rows = raw.map((r) => {
        const row = cleanRow(r, { ...schema, page_name: { type: 'TEXT' } });
        // Giữ tên trang nguồn có liên kết (vd "[[Glenn's Goods]]") để web dẫn tới trang tương ứng
        if (Array.isArray(r.source)) {
          const links = r.source.map(firstLink).filter((l) => l && !/^(Category|File):/i.test(l));
          if (links.length) row.source_links = links;
        }
        return row;
      });
      // Bỏ đồ đã gỡ khỏi game và trang nháp ngoài không gian chính (vd "Petit Planet Wiki:…/Sandbox")
      rows = rows.filter((r) => !r.removed && !String(r.page_name).includes('Sandbox') && !/^(User|Petit Planet Wiki|Template):/.test(r.page_name));
      rows.sort((a, c) => String(a.page_name).localeCompare(String(c.page_name)));
      // An toàn: wiki lỗi / trả thiếu nhiều thì giữ bản cũ
      if (old.length && rows.length < old.length * 0.5) {
        warnings.push(`${b.file}: chỉ lấy được ${rows.length}/${old.length} dòng — giữ bản cũ`);
        data[b.file] = old;
      } else {
        data[b.file] = rows;
      }
    } catch (e) {
      warnings.push(`${b.file}: lỗi ${e.message} — giữ bản cũ`);
      data[b.file] = old;
    }
    console.log(`${b.file}: ${data[b.file].length} dòng`);
  }

  // 2. Gộp công thức vào món ăn
  const recipeBy = Object.fromEntries(data.recipes.map((r) => [r.page_name, r]));
  for (const dish of data.dishes) {
    const r = recipeBy[dish.page_name];
    if (r) {
      dish.ingredients = [1, 2, 3, 4]
        .map((i) => r[`item_${i}`] && { options: r[`item_${i}`], quality: r[`item_${i}_quality`] ?? null })
        .filter(Boolean);
      if (!dish.kitchenware && r.kitchenware) dish.kitchenware = r.kitchenware;
    }
  }
  delete data.recipes;

  // 3. Ảnh cho dòng không có trường image (món ăn, hàng xóm, …)
  const needImg = [];
  for (const [k, rows] of Object.entries(data)) for (const r of rows) if (!r.image) needImg.push(r.page_name);
  if (needImg.length) {
    try {
      const imgs = await fetchPageImages([...new Set(needImg)]);
      for (const rows of Object.values(data)) for (const r of rows) if (!r.image && imgs[r.page_name]) r.image = imgs[r.page_name];
    } catch (e) {
      warnings.push(`ảnh trang: lỗi ${e.message}`);
    }
  }

  // 3b. Tên ảnh đã đổi (file chuyển hướng → link ảnh cũ 404) và ảnh wiki chưa đăng (bỏ, web hiện ô chữ cái luôn)
  try {
    const files = await resolveFiles([...new Set(Object.values(data).flatMap((rows) => rows.map((r) => r.image).filter(Boolean)))]);
    let renamed = 0, missing = 0;
    for (const rows of Object.values(data)) for (const r of rows) {
      if (!r.image || !(r.image in files)) continue;
      if (files[r.image]) { r.image = files[r.image]; renamed++; } else { delete r.image; missing++; }
    }
    console.log(`ảnh: ${renamed} đổi tên theo wiki, ${missing} wiki chưa có file`);
  } catch (e) {
    warnings.push(`kiểm tên ảnh: lỗi ${e.message}`);
  }

  // 3c. Món wiki đã đổi tên: bảng Bucket còn dòng tên cũ (trang cũ chuyển hướng sang trang tên mới, ảnh tên cũ mất)
  //     → bỏ dòng tên cũ nếu tên mới đã có trong cùng bảng; ghi doi-ten.json để web mở link / "Đã có" tên cũ sang tên mới.
  //     Chỉ hỏi wiki về món không có ảnh / ảnh đã đổi tên (món đổi tên đều rơi vào nhóm này) — vài lượt thay vì vài chục.
  const aliasFile = path.join(OUT, 'doi-ten.json');
  const aliases = readJson(aliasFile, []); // [[tên cũ, tên mới, bảng], …]
  const live = (k, n) => data[k]?.some((r) => r.page_name === n);
  // Wiki dời hẳn trang thì bảng chỉ còn tên mới, không còn dòng tên cũ để nhận ra → so với dữ liệu lần chạy trước:
  // tên lần trước có mà nay mất, và tên đích của bí danh cũ nay lại đổi tiếp (A → B, B → C).
  const gone = Object.keys(data).flatMap((k) => {
    const now = new Set(data[k].map((r) => r.page_name));
    return readJson(path.join(OUT, k + '.json'), []).map((r) => r.page_name).filter((n) => !now.has(n)).map((n) => [n, k]);
  });
  const staleTargets = aliases.filter(([, n, k]) => data[k] && !live(k, n)).map(([, n]) => n);
  try {
    const suspect = new Set();
    for (const rows of Object.values(data)) for (const r of rows) if (!r.image || r.image !== `${r.page_name} Icon.png`) suspect.add(r.page_name);
    const redirects = await fetchRedirects([...new Set([...suspect, ...gone.map(([n]) => n), ...staleTargets])]);
    let dropped = 0, kept = 0;
    for (const [k, rows] of Object.entries(data)) {
      const names = new Set(rows.map((r) => r.page_name));
      data[k] = rows.filter((r) => {
        const to = redirects[r.page_name];
        if (!to) return true;
        if (!names.has(to)) { kept++; return true; }
        dropped++;
        if (!aliases.some(([o, , t]) => o === r.page_name && t === k)) aliases.push([r.page_name, to, k]);
        return false;
      });
    }
    console.log(`đổi tên: bỏ ${dropped} dòng tên cũ (đã có dòng tên mới)` + (kept ? `, ${kept} trang chuyển hướng mà tên mới chưa có — giữ` : ''));
    // Đi theo chuyển hướng (có thể nhiều chặng) tới tên đang có trong bảng
    const follow = (n, k) => {
      for (let i = 0; i < 5 && n && !live(k, n); i++) n = redirects[n];
      return n && live(k, n) ? n : null;
    };
    for (const a of aliases) a[1] = follow(a[1], a[2]) ?? a[1];
    const lost = [];
    let moved = 0;
    for (const [n, k] of gone) {
      if (aliases.some(([o, , t]) => o === n && t === k)) continue; // vừa ghi ở trên
      const to = follow(n, k);
      if (to) { aliases.push([n, to, k]); moved++; } else lost.push(n);
    }
    if (gone.length) console.log(`đổi tên: ${moved} món wiki dời hẳn sang tên mới` + (lost.length ? `; mất hẳn (không có trang chuyển hướng): ${lost.join(', ')}` : ''));
  } catch (e) {
    // Lần sau không còn dữ liệu cũ để so → ghi tên ra để thêm lại được
    warnings.push(`kiểm món đổi tên: lỗi ${e.message}` + (gone.length ? ` — tên cũ chưa nối: ${gone.map(([n]) => n).join(', ')}` : ''));
  }
  // Chỉ giữ bí danh mà tên mới còn trong dữ liệu (tên cũ không còn là món riêng)
  const aliasOut = aliases.filter(([o, n, k]) => live(k, n) && !live(k, o)).sort((a, b) => a[0].localeCompare(b[0]));
  if (writeJson(aliasFile, aliasOut)) changed.push('doi-ten');

  // 3d. Món vẫn chưa có ảnh → ảnh đại diện của trang wiki (vd nhà: "House Bright Cottage (Green).png")
  const noImg = [...new Set(Object.values(data).flatMap((rows) => rows.filter((r) => !r.image).map((r) => r.page_name)))];
  if (noImg.length) {
    try {
      const imgs = await fetchPageImages(noImg);
      let found = 0;
      for (const rows of Object.values(data)) for (const r of rows) if (!r.image && imgs[r.page_name]) { r.image = imgs[r.page_name]; found++; }
      console.log(`ảnh: ${found} món lấy ảnh đại diện của trang, ${noImg.length - found} món wiki chưa có ảnh`);
    } catch (e) {
      warnings.push(`ảnh đại diện: lỗi ${e.message}`);
    }
  }

  for (const [k, rows] of Object.entries(data)) {
    counts[k] = rows.length;
    if (writeJson(path.join(OUT, k + '.json'), rows)) changed.push(k);
  }
  // Chỉ mục tìm kiếm gọn cho cả web: [tên, bảng, ảnh, độ hiếm]
  const search = Object.entries(data).flatMap(([k, rows]) => rows.map((r) => [r.page_name, k, r.image ?? '', r.quality ?? '']));
  if (writeJson(path.join(OUT, 'search.json'), search)) changed.push('search');

  // 3e. Công thức lai hoa: wiki không có bảng Bucket, chỉ ghi trên trang từng hoa lai
  //     ({{Recipe |Hoa A = 1 |Hoa B = 1 |type = Flower Breeding}}) → lai-hoa.json: [hoa ra, hoa A, hoa B]
  const laiFile = path.join(OUT, 'lai-hoa.json');
  const oldLai = readJson(laiFile, []);
  try {
    const hybrids = data.items.filter((r) => r.category === 'Flower' && r.type === 'Hybrid Flower').map((r) => r.page_name);
    const texts = await fetchWikitext(hybrids);
    const lai = [];
    const noRecipe = [];
    // Trang wiki có lúc gõ sai tên hoa bố mẹ (vd "Fuschia Moss Rose") → đổi sang tên hoa gần giống duy nhất (khác ≤ 2 chữ)
    const flowerNames = data.items.filter((r) => r.category === 'Flower').map((r) => r.page_name);
    const fixName = (n) => {
      if (flowerNames.includes(n)) return n;
      const near = flowerNames.filter((f) => editDistance(f.toLowerCase(), n.toLowerCase()) <= 2);
      if (near.length !== 1) return n;
      console.log(`  lai hoa: wiki ghi "${n}" → hiểu là "${near[0]}"`);
      return near[0];
    };
    for (const t of hybrids) {
      const parts = texts[t] ? templateParts(texts[t], 'Recipe') ?? [] : [];
      const kv = parts.map((p) => p.replace(/<!--[\s\S]*?-->/g, '').split('=').map((s) => s.trim())).filter(([k, v]) => k && v);
      const type = kv.find(([k]) => k.toLowerCase() === 'type')?.[1] ?? '';
      const parents = kv.filter(([k]) => !['page', 'type', 'sort'].includes(k.toLowerCase()))
        .flatMap(([k, v]) => Array(Math.max(1, Number(v) || 1)).fill(fixName(k)));
      if (!/flower breeding/i.test(type) || parents.length !== 2) { noRecipe.push(t); continue; }
      lai.push([t, ...parents.sort()]);
    }
    lai.sort((a, c) => a[0].localeCompare(c[0]));
    console.log(`lai hoa: ${lai.length}/${hybrids.length} hoa lai có công thức` + (noRecipe.length ? ` — chưa có: ${noRecipe.join(', ')}` : ''));
    if (oldLai.length && lai.length < oldLai.length * 0.5) warnings.push(`lai hoa: chỉ lấy được ${lai.length}/${oldLai.length} công thức — giữ bản cũ`);
    else if (writeJson(laiFile, lai)) changed.push('lai-hoa');
    counts['lai-hoa'] = lai.length;
  } catch (e) {
    warnings.push(`lai hoa: lỗi ${e.message} — giữ bản cũ`);
  }

  // 3f. Nấu ăn: tên tiếng Việt chính thức (game có tiếng Việt từ 04/12/2026) + icon nhóm nguyên liệu / dụng cụ nấu
  //     - ten-vi.json: { tên Anh: tên Việt } của món ăn + nguyên liệu, đọc ô `vi` trong {{Other Languages}} trên trang từng món
  //       (wiki không có bảng Bucket cho tên ngôn ngữ khác; ô trống thì bỏ — web dùng tên tạm dịch ở public/dich/vi-ten.json).
  //     - nau-an.json: { icons: { nhóm / dụng cụ: tên file icon } } — nguyên liệu dạng nhóm (Fruit, Meat (Type)…) không phải món,
  //       icon wiki là "<tên> Icon.png" (bỏ đuôi " (Type)" nếu cần); nhóm chưa có icon thì lấy icon nhóm lớn (Blue Fruit → Fruit).
  //       + skill: bảng "Cooking Skill" của trang wiki "Cooking" (cấp, EXP, mở khoá gì, danh hiệu từng nhóm cấp) — đọc lỗi thì giữ bảng cũ.
  try {
    const itemNames = new Set(data.items.map((r) => r.page_name));
    const options = [...new Set(data.dishes.flatMap((d) => (d.ingredients ?? []).flatMap((i) => i.options)))];
    const titles = [...data.dishes.map((d) => d.page_name), ...options.filter((o) => itemNames.has(o))];
    const texts = await fetchWikitext([...titles, 'Cooking']);
    const vi = {};
    for (const t of titles) {
      const v = texts[t] ? cleanWiki(parseTemplate(texts[t], 'Other Languages')?.vi ?? '') : '';
      if (v && v !== t) vi[t] = v;
    }
    const viFile = path.join(OUT, 'ten-vi.json');
    const oldVi = readJson(viFile, {});
    if (Object.keys(vi).length < Object.keys(oldVi).length * 0.5) warnings.push(`tên Việt: chỉ lấy được ${Object.keys(vi).length}/${Object.keys(oldVi).length} — giữ bản cũ`);
    else if (writeJson(viFile, Object.fromEntries(Object.entries(vi).sort(([a], [b]) => a.localeCompare(b))))) changed.push('ten-vi');
    counts['ten-vi'] = Object.keys(vi).length;
    console.log(`tên Việt: ${Object.keys(vi).length}/${titles.length} món ăn + nguyên liệu đã có tên tiếng Việt trên wiki`);

    const groups = [...options.filter((o) => !itemNames.has(o)), ...new Set(data.dishes.map((d) => d.kitchenware).filter(Boolean))];
    const tries = (g) => [...new Set([g, g.replace(/ \(Type\)$/, ''), g.replace(/ \(Type\)$/, '').split(' ').pop()])].map((n) => `${n} Icon.png`);
    const files = await resolveFiles([...new Set(groups.flatMap(tries))]);
    const icons = {};
    const noIcon = [];
    for (const g of groups) {
      const f = tries(g).find((n) => files[n] !== null);
      if (f) icons[g] = files[f] || f; else noIcon.push(g);
    }
    if (noIcon.length) console.log(`  nấu ăn: chưa có icon cho ${noIcon.join(', ')}`);
    const nauFile = path.join(OUT, 'nau-an.json');
    let skill = texts.Cooking ? parseCookingSkill(texts.Cooking) : [];
    if (skill.length < 5) {
      warnings.push(`nấu ăn: không đọc được bảng Cooking Skill (${skill.length} cấp) — giữ bảng cũ`);
      skill = readJson(nauFile, {}).skill ?? [];
    }
    counts['cap-nau-an'] = skill.length;
    if (writeJson(nauFile, { icons: Object.fromEntries(Object.entries(icons).sort(([a], [b]) => a.localeCompare(b))), skill })) changed.push('nau-an');
  } catch (e) {
    warnings.push(`nấu ăn (tên Việt / icon): lỗi ${e.message} — giữ bản cũ`);
  }

  // 3c. Sự kiện: mọi trang dùng khung "Event Infobox" → events.json (banner trượt ở Trang chủ); nội dung trang lấy ở bước 4
  let eventPages = [];
  try {
    const list = await api({ action: 'query', list: 'embeddedin', eititle: 'Template:Event Infobox', einamespace: 0, eilimit: 500 });
    const titles = list.query.embeddedin.map((p) => p.title);
    const texts = await fetchWikitext(titles);
    const events = [];
    for (const t of titles) {
      const box = texts[t] ? parseTemplate(texts[t], 'Event Infobox') : null;
      if (!box) continue;
      const desc = templateParts(texts[t], 'Description')?.[0];
      events.push({
        page_name: t,
        name: cleanWiki(box.name ?? t),
        image: box.image ? box.image.replace(/_/g, ' ') : null,
        type: box.type ?? null, // In-Game | Web
        start: bannerTime(box.time_start, box.time_start_offset),
        end: bannerTime(box.time_end, box.time_end_offset), // "none" → null (không giới hạn)
        details: box.details?.startsWith('http') ? box.details : null,
        desc: desc ? cleanWiki(desc).trim() : null,
      });
    }
    if (events.length === 0 && titles.length > 0) throw new Error('không đọc được khung Event Infobox');
    events.sort((a, b) => String(b.start).localeCompare(String(a.start)));
    eventPages = events.map((e) => e.page_name);
    counts.events = events.length;
    console.log(`events: ${events.length} sự kiện`);
    if (writeJson(path.join(OUT, 'events.json'), events)) changed.push('events');
  } catch (e) {
    warnings.push(`sự kiện: lỗi ${e.message} — giữ bản cũ`);
    eventPages = readJson(path.join(OUT, 'events.json'), []).map((e) => e.page_name);
  }

  // 4. Trang hướng dẫn + trang từng hàng xóm + nhóm sinh vật + trang sự kiện (chỉ tải lại trang có sửa)
  let mainSrc = null;
  try { mainSrc = await fetchMainPageSource(); } catch (e) { warnings.push(`Trang chủ wiki: lỗi ${e.message}`); }
  const guidePages = [...new Set([...GUIDE_PAGES, ...(mainSrc ? mainPageLinks(mainSrc) : [])])].filter((t) => !SKIP_PAGES.includes(t));
  const neighborPages = data.neighbors.map((n) => n.page_name);
  const groupPages = [...new Set(data.creatures.map((c) => c.group).filter(Boolean))];
  const allPages = [...new Set([...guidePages, ...neighborPages, ...groupPages, ...eventPages])];
  const index = readJson(path.join(OUT, 'pages', 'index.json'), {});
  const newIndex = {};
  try {
    const info = await fetchPageInfo(allPages);
    for (const title of allPages) {
      const i = info[title];
      if (!i) { warnings.push(`trang "${title}" không có trên wiki`); continue; }
      const slug = slugify(title);
      const file = path.join(OUT, 'pages', slug + '.json');
      const kind = guidePages.includes(title) ? 'guide' : neighborPages.includes(title) ? 'neighbor' : eventPages.includes(title) ? 'event' : 'group';
      if (index[title]?.revid === i.lastrevid && fs.existsSync(file)) {
        newIndex[title] = { ...index[title], kind };
        continue;
      }
      try {
        const p = await fetchParsed(title);
        writeJson(file, { title, wikiTitle: p.title, revid: p.revid, html: p.html });
        newIndex[title] = { slug, revid: p.revid, kind };
        changed.push('page:' + title);
        console.log(`  trang: ${title}`);
      } catch (e) {
        warnings.push(`trang "${title}": lỗi ${e.message}`);
        if (index[title]) newIndex[title] = index[title];
      }
    }
  } catch (e) {
    warnings.push(`danh sách trang: lỗi ${e.message} — giữ bản cũ`);
    Object.assign(newIndex, index);
  }
  if (writeJson(path.join(OUT, 'pages', 'index.json'), newIndex)) changed.push('pages/index');
  // Xoá file của trang không còn trong danh sách (vd trang đã bỏ, hàng xóm đổi tên)
  const keep = new Set(Object.values(newIndex).map((p) => p.slug + '.json'));
  for (const f of fs.readdirSync(path.join(OUT, 'pages'))) {
    if (f !== 'index.json' && f.endsWith('.json') && !keep.has(f)) {
      fs.unlinkSync(path.join(OUT, 'pages', f));
      changed.push('xoá trang:' + f);
    }
  }

  // 4b. Banner (Starsea Call): mọi trang dùng khung "Starsea Call Infobox"
  try {
    const list = await api({ action: 'query', list: 'embeddedin', eititle: 'Template:Starsea Call Infobox', einamespace: 0, eilimit: 500 });
    const titles = list.query.embeddedin.map((p) => p.title);
    const texts = await fetchWikitext(titles);
    const furniture = new Set((data.furniture ?? []).map((r) => r.page_name));
    const clothing = new Set((data.clothing ?? []).map((r) => r.page_name));
    const banners = [];
    for (const t of titles) {
      if (!texts[t]) continue;
      const b = await bannerFromPage(t, texts[t], fetchCategoryMembers);
      // Banner nội thất hay trang phục: theo món rơi ra / tiền đổi đồ
      const f = b.drops.filter((d) => furniture.has(d.name)).length, c = b.drops.filter((d) => clothing.has(d.name)).length;
      b.theme = f > c || /block/i.test(b.currency ?? '') ? 'furniture' : c > f || /yarn|cloth/i.test(b.currency ?? '') ? 'outfit' : null;
      banners.push(b);
    }
    banners.sort((a, b) => String(b.start).localeCompare(String(a.start)));
    counts.banners = banners.length;
    console.log(`banners: ${banners.length} banner`);
    if (writeJson(path.join(OUT, 'banners.json'), banners)) changed.push('banners');
  } catch (e) {
    warnings.push(`banner: lỗi ${e.message} — giữ bản cũ`);
  }

  // 4c. Hình cho nhóm quà hàng xóm thích / không thích (món ví dụ từ dữ liệu vừa ghi) → qua-tang.json
  try {
    const g = writeGiftHints(OUT);
    counts['qua-tang'] = g.count;
    if (g.changed) changed.push('qua-tang');
    if (g.missing.length) warnings.push(`nhóm quà chưa có hình: ${g.missing.join(', ')}`);
  } catch (e) { warnings.push(`hình nhóm quà: lỗi ${e.message} — giữ bản cũ`); }

  // 5. Đếm ngược
  let countdowns = oldMeta.countdowns ?? [];
  if (mainSrc) {
    try { countdowns = parseCountdowns(mainSrc); } catch (e) { warnings.push(`đếm ngược: lỗi ${e.message}`); }
  }
  if (JSON.stringify(countdowns) !== JSON.stringify(oldMeta.countdowns)) changed.push('countdowns');

  const now = new Date().toISOString();
  const meta = {
    source: 'https://petitplanet.wiki',
    sourceName: 'The Petit Planet Wiki',
    license: 'CC BY-NC-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
    dataUpdatedAt: changed.length ? now : (oldMeta.dataUpdatedAt ?? now),
    counts,
    countdowns,
  };
  writeJson(path.join(OUT, 'meta.json'), meta);

  console.log(`\nXong sau ${((Date.now() - started) / 1000).toFixed(0)} giây, ${requestCount} yêu cầu tới wiki.`);
  console.log(changed.length ? `Có thay đổi: ${changed.join(', ')}` : 'Không có gì thay đổi.');
  if (warnings.length) console.log('Cảnh báo:\n- ' + warnings.join('\n- '));
  // Trên GitHub Actions: in thêm dạng ::warning:: → hiện khung vàng ở trang lượt chạy, xem được không cần đăng nhập
  // (lượt chạy vẫn xanh; trước đây lỗi lấy dữ liệu chỉ nằm trong nhật ký nên dữ liệu đứng yên mà không ai biết)
  if (process.env.GITHUB_ACTIONS) {
    for (const w of warnings) console.log('::warning title=Lấy dữ liệu wiki::' + w.replace(/\r?\n/g, ' ').replace(/%/g, '%25'));
    if (!changed.length) console.log('::notice title=Lấy dữ liệu wiki::Không có gì thay đổi so với lần trước.');
  }
  // Chữ mới từ wiki chưa có trong từ điển dịch (public/dich/) — web tạm hiện tiếng Anh; `npm run chua-dich` để lấy danh sách
  try {
    const miss = untranslated();
    const n = Object.keys(miss.ngan).length, d = Object.keys(miss.dai).length, p = Object.keys(miss.trang).length;
    console.log(n + d + p ? `Chưa dịch: ${n} chữ ngắn, ${d} câu dài, ${p} đoạn trang wiki — web tạm hiện tiếng Anh.` : 'Bản dịch: đủ.');
  } catch (e) { console.log('Không kiểm được bản dịch: ' + e.message); }
  // Lỗi toàn bộ (không lấy được bảng nào) thì báo lỗi để GitHub Actions dừng, không đăng bản hỏng
  if (Object.values(counts).every((c) => c === 0)) process.exit(1);
}

main().catch((e) => { console.error(e); process.exit(1); });
