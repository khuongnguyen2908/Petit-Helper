// Lấy danh sách code game (Redemption Code) từ The Petit Planet Wiki → public/data/codes.json.
// Chỉ đọc đúng 1 trang (1 yêu cầu), nên chạy mỗi giờ được (workflow .github/workflows/code-game.yml).
// Wiki lỗi / trang trống / đọc không ra code nào → giữ nguyên file cũ, không báo lỗi (để workflow không đỏ mỗi giờ).
// Chạy: node scripts/lay-code.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILE = path.join(ROOT, 'public', 'data', 'codes.json');
const API = 'https://petitplanet.wiki/api.php';
const PAGE = 'Redemption Code';
const UA = 'PetitHelper/1.0 (non-commercial fan site; hourly check of the Redemption Code page)';

/** Máy chủ theo cách ghi của wiki (xem chú thích trong mã nguồn trang). */
const SERVERS = {
  A: 'Mọi máy chủ',
  G: 'Global (Mỹ, Châu Âu, Châu Á, TW/HK/Macao)',
  NA: 'Mỹ', EU: 'Châu Âu', SEA: 'Châu Á', CN: 'Trung Quốc', SAR: 'TW/HK/Macao',
};

async function fetchPage() {
  const u = new URL(API);
  const params = {
    action: 'query', prop: 'revisions', rvprop: 'content|timestamp', rvslots: 'main',
    titles: PAGE, redirects: '1', format: 'json', formatversion: '2',
  };
  for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  let last;
  for (let i = 1; i <= 3; i++) {
    try {
      const r = await fetch(u, { headers: { 'User-Agent': UA, 'Accept': 'application/json' } });
      const text = await r.text();
      if (!r.ok || text.trimStart().startsWith('<')) throw new Error(`HTTP ${r.status}: ${text.slice(0, 120)}`);
      const page = JSON.parse(text).query?.pages?.[0];
      const rev = page?.revisions?.[0];
      if (!rev) throw new Error('không thấy trang ' + PAGE);
      return { text: rev.slots.main.content, timestamp: rev.timestamp };
    } catch (e) {
      last = e;
      if (i < 3) await new Promise((r) => setTimeout(r, 5000 * i));
    }
  }
  throw last;
}

/** Cắt các {{Code Row|…}} (bỏ /Header, /Footer); đếm cặp {{ }} để không vỡ khi có mẫu lồng nhau. */
function findRows(src) {
  const body = src.replace(/<!--[\s\S]*?-->/g, '');
  const rows = [];
  const re = /\{\{\s*Code Row\s*\|/g;
  let m;
  while ((m = re.exec(body))) {
    let depth = 0, i = m.index;
    for (; i < body.length; i++) {
      if (body.startsWith('{{', i)) { depth++; i++; }
      else if (body.startsWith('}}', i)) { depth--; i++; if (depth === 0) break; }
    }
    rows.push(body.slice(m.index + 2, i - 1));
    re.lastIndex = i;
  }
  return rows;
}

/** Tách tham số theo dấu | ở tầng ngoài cùng (bỏ qua | nằm trong {{ }}, [[ ]], <ref>). */
function splitParams(inner) {
  const parts = [];
  let depth = 0, inRef = false, cur = '';
  for (let i = 0; i < inner.length; i++) {
    const two = inner.slice(i, i + 2);
    if (!inRef && /^<ref[\s>]/i.test(inner.slice(i, i + 5))) inRef = true;
    if (inRef && inner.slice(i, i + 6).toLowerCase() === '</ref>') inRef = false;
    if (two === '{{' || two === '[[') { depth++; cur += two; i++; continue; }
    if (two === '}}' || two === ']]') { depth--; cur += two; i++; continue; }
    if (inner[i] === '|' && depth === 0 && !inRef) { parts.push(cur); cur = ''; continue; }
    cur += inner[i];
  }
  parts.push(cur);
  const pos = [], named = {};
  for (const p of parts.slice(1)) { // phần 0 là tên mẫu
    const eq = p.match(/^\s*([a-z]+)\s*=([\s\S]*)$/i);
    if (eq) named[eq[1].toLowerCase()] = eq[2].trim();
    else pos.push(p.trim());
  }
  return { pos, named };
}

function clean(s) {
  return (s || '')
    .replace(/<ref[\s\S]*?(<\/ref>|\/>)/gi, '')
    .replace(/\{\{[^{}]*\}\}/g, '')
    .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
    .replace(/\[(https?:\/\/\S+)\s+([^\]]+)\]/g, '$2')
    .replace(/'''?/g, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** "2027-01-03" → hết hạn cuối ngày đó (UTC); "2027-01-03 03:59" → đúng giờ đó (UTC). Không ra ngày → null. */
function parseExpiry(s) {
  const m = (s || '').match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
  if (!m) return null;
  const [, y, mo, d, h, mi] = m;
  if (h != null) return new Date(Date.UTC(+y, +mo - 1, +d, +h, +mi)).toISOString();
  return new Date(Date.UTC(+y, +mo - 1, +d, 23, 59, 59)).toISOString();
}

function parseRow(inner) {
  const { pos, named } = splitParams(inner);
  const [codeRaw = '', server = '', reward = '', found = '', expiry = '', notes = ''] = pos;
  const notACode = /^y/i.test(named.notacode || '');
  const linkM = codeRaw.match(/\[(https?:\/\/\S+)\s+([^\]]+)\]/);
  const codes = notACode
    ? [clean(codeRaw)]
    : clean(codeRaw).split(/\s*;\s*/).map((c) => c.trim()).filter(Boolean);
  const rewards = reward.split(';').map((r) => clean(r)).filter(Boolean).map((r) => {
    const q = r.match(/^(.*?)\s*[*×x]\s*([\d,.]+)\s*$/);
    return q ? [q[1].trim(), Number(q[2].replace(/[,.]/g, ''))] : [r, 1];
  });
  const refM = (named.ref || '').match(/\[(https?:\/\/\S+)\s+([^\]]+)\]/);
  const refText = clean((named.ref || '').replace(/<\/?ref[^>]*>/gi, '').replace(/\[(https?:\/\/\S+)\s+([^\]]+)\]/g, '$2'));
  return {
    codes,
    ...(notACode ? { notACode: true, link: linkM?.[1] } : {}),
    server: server.trim(),
    serverText: SERVERS[server.trim().toUpperCase()] || clean(server),
    rewards,
    found: found.match(/\d{4}-\d{2}-\d{2}/)?.[0] || clean(found) || null,
    expires: parseExpiry(expiry),
    expiryText: clean(expiry) || null,
    notes: clean(notes) || null,
    ...(refM ? { source: { url: refM[1], text: refText || refM[2] } } : {}),
  };
}

function readOld() {
  try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return null; }
}

async function main() {
  const old = readOld();
  let page;
  try {
    page = await fetchPage();
  } catch (e) {
    console.warn(`::warning::Không đọc được trang ${PAGE} trên wiki, giữ code cũ: ${e.message}`);
    return;
  }
  const rows = findRows(page.text);
  const list = rows.map(parseRow).filter((r) => r.codes.length);
  if (!list.length && old?.list?.length) {
    console.warn(`::warning::Trang ${PAGE} không đọc ra code nào (trước có ${old.list.length}), giữ code cũ.`);
    return;
  }
  const out = {
    page: 'https://petitplanet.wiki/wiki/' + PAGE.replace(/ /g, '_'),
    wikiUpdated: page.timestamp,
    list,
  };
  const json = JSON.stringify(out, null, 1) + '\n';
  if (old && JSON.stringify(old, null, 1) + '\n' === json) {
    console.log(`Code game không đổi (${list.length} dòng).`);
    return;
  }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, json);
  console.log(`Đã ghi ${list.length} dòng code vào public/data/codes.json (trước: ${old?.list?.length ?? 0}).`);
}

main().catch((e) => { console.warn(`::warning::Lỗi lấy code game: ${e.stack || e}`); });
