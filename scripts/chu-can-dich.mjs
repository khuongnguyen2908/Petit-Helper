/**
 * Liệt kê chữ tiếng Anh từ wiki cần dịch sang tiếng Việt, so với từ điển dịch đang có.
 *
 * Từ điển (AI / người dịch viết tay, script lấy dữ liệu KHÔNG ghi đè):
 *   public/dich/vi-ngan.json  — chữ ngắn: nơi sống, thời tiết, màu, kiểu, nguồn có… { "English": "Tiếng Việt" }
 *   public/dich/vi-dai.json   — câu dài: mô tả món, lời giới thiệu hàng xóm.
 * Chữ không cần dịch (tên riêng) thì không đưa vào từ điển — web hiện nguyên tiếng Anh.
 *
 * Quy tắc dịch (bảng từ thống nhất, tên riêng giữ tiếng Anh): scripts/huong-dan-dich.md.
 * Chạy: `npm run chua-dich` → ghi dich-tam/chua-dich.json (không commit) gồm các chữ chưa có trong từ điển,
 * kèm tên trường để biết ngữ cảnh. Dịch xong thì thêm vào đúng file từ điển.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { segmentsOf } from './doan-trang.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = join(ROOT, 'public', 'data');
export const DICT_FILES = {
  ngan: join(ROOT, 'public', 'dich', 'vi-ngan.json'),
  dai: join(ROOT, 'public', 'dich', 'vi-dai.json'),
  trang: join(ROOT, 'public', 'dich', 'vi-trang.json'),
};

/** Loại trang wiki được dịch theo đoạn (pages/index.json: guide / neighbor / group) — từ điển vi-trang.json, cách tách: scripts/doan-trang.mjs. */
export const PAGE_KINDS = ['guide', 'neighbor', 'group'];
/** Loại trang mà web ẩn khung thông tin wiki (WikiHtml hideInfobox) — đoạn trong khung đó không hiện nên không cần dịch. */
export const HIDE_INFOBOX_KINDS = ['neighbor'];

/** Trường được dịch (theo bảng). Trường khác (tên, bộ, hiệu ứng món ăn, thiên hà…) giữ tiếng Anh như trong game. */
export const FIELDS = {
  creatures: ['category', 'type', 'habitat', 'distribution', 'time', 'weather', 'description'],
  furniture: ['category', 'type', 'color', 'material', 'source', 'inspo_source', 'description'],
  clothing: ['category', 'type', 'style', 'color', 'material', 'source', 'description'],
  dishes: ['category', 'type', 'kitchenware', 'cuisine', 'source', 'description'],
  items: ['category', 'type', 'source', 'description'],
  sets: ['type', 'source', 'description'],
  neighbors: ['role', 'subtitle', 'pronouns', 'likes', 'loves', 'dislikes', 'about'],
  banners: ['quote', 'rules'],
};
const LONG = new Set(['description', 'about', 'quote', 'rules']);

const rowsOf = (file) => {
  const d = JSON.parse(readFileSync(join(DATA, `${file}.json`), 'utf8'));
  return Array.isArray(d) ? d : d.rows;
};

/** Map chữ → { kind: 'ngan' | 'dai', fields: Set<'bảng.trường'> } — bỏ tên món / tên trang (giữ tiếng Anh). */
export function collect() {
  const names = new Set();
  for (const file of Object.keys(FIELDS)) for (const r of rowsOf(file)) if (r.page_name) names.add(r.page_name);
  const out = new Map();
  for (const [file, fields] of Object.entries(FIELDS)) {
    for (const r of rowsOf(file)) {
      for (const f of fields) {
        const v = r[f];
        for (const x of Array.isArray(v) ? v : [v]) {
          if (typeof x !== 'string' || !/[a-z]/i.test(x) || names.has(x)) continue;
          const text = x.trim();
          const e = out.get(text) ?? { kind: LONG.has(f) ? 'dai' : 'ngan', fields: new Set() };
          e.fields.add(`${file}.${f}`);
          out.set(text, e);
        }
      }
    }
  }
  return out;
}

export function loadDicts() {
  const read = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : {});
  return { ngan: read(DICT_FILES.ngan), dai: read(DICT_FILES.dai), trang: read(DICT_FILES.trang) };
}

/** Đoạn chữ của các trang wiki cần dịch: Map đoạn → tên các trang có đoạn đó. Bỏ đoạn chỉ là tên món. */
export function collectPages() {
  const names = new Set(JSON.parse(readFileSync(join(DATA, 'search.json'), 'utf8')).map((e) => e[0]));
  const idx = JSON.parse(readFileSync(join(DATA, 'pages', 'index.json'), 'utf8'));
  const out = new Map();
  for (const [title, e] of Object.entries(idx)) {
    if (!PAGE_KINDS.includes(e.kind)) continue;
    const f = join(DATA, 'pages', `${e.slug}.json`);
    if (!existsSync(f)) continue;
    for (const k of segmentsOf(JSON.parse(readFileSync(f, 'utf8')).html, HIDE_INFOBOX_KINDS.includes(e.kind))) {
      if (names.has(k)) continue;
      out.set(k, [...new Set([...(out.get(k) ?? []), title])]);
    }
  }
  return out;
}

/** Chữ chưa có trong từ điển. Để trống ("") trong từ điển = đã xem, cố ý giữ tiếng Anh. */
export function missing() {
  const dicts = loadDicts();
  const miss = { ngan: {}, dai: {}, trang: {} };
  for (const [text, e] of collect()) {
    if (!(text in dicts[e.kind])) miss[e.kind][text] = [...e.fields].join(', ');
  }
  for (const [text, pages] of collectPages()) {
    if (!(text in dicts.trang)) miss.trang[text] = pages.join(', ');
  }
  return miss;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const miss = missing();
  mkdirSync(join(ROOT, 'dich-tam'), { recursive: true });
  writeFileSync(join(ROOT, 'dich-tam', 'chua-dich.json'), JSON.stringify(miss, null, 1));
  console.log(`Chưa dịch: ${Object.keys(miss.ngan).length} chữ ngắn, ${Object.keys(miss.dai).length} câu dài, ${Object.keys(miss.trang).length} đoạn trang wiki → dich-tam/chua-dich.json`);
}
