// Hình cho sở thích quà của hàng xóm (mục Thích / Không thích).
// Wiki chỉ ghi tên nhóm (Red, Plastic, Farm Decor, Contains Fish…) không kèm hình → chọn một món ví dụ thuộc nhóm đó
// từ dữ liệu đã lấy (nội thất, quần áo, món ăn, vật phẩm, sinh vật) + cách lọc để web mở danh sách mọi món thuộc nhóm.
// Ghi public/data/qua-tang.json: { "<nhóm>": { kind, section, file, example, filter: [trường, giá trị] | null, q: chữ lọc | null } }.
// Giá trị là tên một món có trang (Laptop, Wildgrass…) thì không ghi — web hiện thẳng ảnh món đó.
// Chạy riêng: node scripts/qua-tang.mjs (đọc public/data). lay-du-lieu.mjs gọi buildGiftHints() sau khi ghi dữ liệu.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'public', 'data');

/** [file, trường, loại, mục web]. Nhóm khớp nhiều quy tắc thì lấy quy tắc có nhiều món nhất. */
const RULES = [
  ['furniture', 'color', 'color', 'noi-that'], ['clothing', 'color', 'color', 'quan-ao'],
  ['furniture', 'material', 'material', 'noi-that'], ['clothing', 'material', 'material', 'quan-ao'],
  ['furniture', 'type', 'furniture', 'noi-that'], ['furniture', 'category', 'furniture', 'noi-that'],
  ['clothing', 'type', 'clothing', 'quan-ao'], ['clothing', 'category', 'clothing', 'quan-ao'], ['clothing', 'style', 'style', 'quan-ao'],
  ['dishes', 'type', 'dish', 'mon-an'], ['dishes', 'category', 'dish', 'mon-an'],
  ['creatures', 'type', 'creature', 'sinh-vat'], ['creatures', 'category', 'creature', 'sinh-vat'],
  ['items', 'category', 'item', 'vat-pham'], ['items', 'type', 'item', 'vat-pham'],
];
const SECTION_OF = { furniture: 'noi-that', clothing: 'quan-ao', dishes: 'mon-an', items: 'vat-pham', creatures: 'sinh-vat' };
const QUALITY = ['Common', 'Gray', 'Uncommon', 'Green', 'Rare', 'Blue', 'Epic', 'Purple', 'Stellar', 'Gold', 'Legendary', 'Miracle'];

const norm = (s) => String(s).trim().replace(/ \((Material|Type)\)$/i, '').toLowerCase().replace(/(?<=\w)s$/, '');
const list = (v) => (v == null ? [] : (Array.isArray(v) ? v : [v])).flatMap((x) => (typeof x === 'string' ? x.split(';') : [])).map((x) => x.trim()).filter(Boolean);
const qRank = (r) => { const i = QUALITY.indexOf(String(r.quality ?? '')); return i < 0 ? 99 : i; };
/** Món ví dụ: có ảnh; ưu tiên món chỉ thuộc đúng nhóm đó (vd chỉ một màu), độ hiếm thấp, tên A→Z — cố định giữa các lần chạy. */
function pick(rows, purity = () => 0) {
  return rows.filter((r) => r.image).sort((a, b) => purity(a) - purity(b) || qRank(a) - qRank(b) || a.page_name.localeCompare(b.page_name))[0];
}

export function buildGiftHints(dataDir = DATA) {
  const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(dataDir, f + '.json'), 'utf8')); } catch { return []; } };
  const D = Object.fromEntries(Object.keys(SECTION_OF).map((f) => [f, read(f)]));
  // Wiki đổi tên loại món (12/2026) "Veggie" → "Vegetarian Dish", "Mixed" → "Mixed Dish"; hàng xóm ghi lúc tên cũ, lúc tên mới.
  // Gộp về tên cũ như web (src/lib/data.ts FIELD_ALIASES) để nhóm quà khớp và bộ lọc web mở đúng.
  const DISH_TYPE = { 'Vegetarian Dish': 'Veggie', 'Mixed Dish': 'Mixed' };
  D.dishes = D.dishes.map((r) => (r.type ? { ...r, type: list(r.type).map((t) => DISH_TYPE[t] ?? t) } : r));
  const neighbors = read('neighbors');
  const itemNames = new Set(Object.values(D).flat().map((r) => r.page_name));
  const values = [...new Set(neighbors.flatMap((n) => [...list(n.likes), ...list(n.dislikes)]))].sort();
  const hints = {};
  const missing = [];
  for (const v of values) {
    if (itemNames.has(v)) continue;
    const want = norm(DISH_TYPE[v] ?? v);
    // 1. Trường dữ liệu trùng tên nhóm (màu, chất liệu, kiểu…)
    let best = null;
    for (const [file, field, kind, section] of RULES) {
      const rows = D[file].filter((r) => list(r[field]).some((x) => norm(x) === want));
      if (rows.length && (!best || rows.length > best.rows.length)) best = { file, field, kind, section, rows };
    }
    if (best) {
      // Ưu tiên món có chính chữ đó trong tên (vd "Red Fire Hydrant" cho màu Đỏ) để hình nhìn ra ngay nhóm
      const named = new RegExp(`\\b${v.replace(/ \((Material|Type)\)$/i, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
      const ex = pick(best.rows, (r) => (named.test(r.page_name) ? 0 : 10) + list(r[best.field]).length);
      const raw = list(ex?.[best.field] ?? best.rows[0][best.field]).find((x) => norm(x) === want);
      hints[v] = { kind: best.kind, section: best.section, file: ex?.image ?? null, example: ex?.page_name ?? null, filter: [best.field, raw], q: null };
      continue;
    }
    // 2. "Contains X": món ăn có nguyên liệu X → trang Nấu ăn lọc theo X
    const m = /^Contains (.+)$/i.exec(v);
    if (m) {
      const w = norm(m[1]);
      const rows = D.dishes.filter((r) => (r.ingredients ?? []).some((s) => (s.options ?? []).some((o) => norm(o).split(/\s+/).includes(w) || norm(o) === w)));
      const ex = pick(rows);
      if (ex) { hints[v] = { kind: 'contains', section: 'nau-an', file: ex.image, example: ex.page_name, filter: null, q: m[1] }; continue; }
    }
    // 3. Tên món chứa chữ đó (Bookshelf, Fridge, Plushie, Pepper…) → mục có nhiều món nhất, lọc bằng ô chữ
    const word = v.replace(/ \((Material|Type)\)$/i, '');
    // Chính tên đó là một món (vd Pepper (Type) → Pepper): lấy món đó làm ví dụ
    const self = Object.keys(SECTION_OF).map((file) => [file, D[file].find((r) => r.page_name === word && r.image)]).find(([, r]) => r);
    if (self) {
      hints[v] = { kind: 'name', section: SECTION_OF[self[0]], file: self[1].image, example: word, filter: null, q: word };
      continue;
    }
    // Khớp cả từ (Desk không khớp Desktop), cho phép số nhiều
    const re = new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(e?s)?\\b`, 'i');
    let byName = null;
    for (const file of Object.keys(SECTION_OF)) {
      const rows = D[file].filter((r) => re.test(r.page_name));
      if (rows.length && (!byName || rows.length > byName.rows.length)) byName = { file, rows };
    }
    if (byName) {
      const ex = pick(byName.rows);
      hints[v] = { kind: byName.file === 'furniture' ? 'furniture' : 'name', section: SECTION_OF[byName.file], file: ex?.image ?? null, example: ex?.page_name ?? null, filter: null, q: word };
      continue;
    }
    missing.push(v);
  }
  return { hints, missing };
}

export function writeGiftHints(dataDir = DATA) {
  const { hints, missing } = buildGiftHints(dataDir);
  const file = path.join(dataDir, 'qua-tang.json');
  const text = JSON.stringify(Object.fromEntries(Object.entries(hints).sort(([a], [b]) => a.localeCompare(b)))) + '\n';
  const changed = !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text;
  if (changed) fs.writeFileSync(file, text);
  return { changed, count: Object.keys(hints).length, missing };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = writeGiftHints();
  console.log(`Hình nhóm quà: ${r.count} nhóm${r.changed ? ' (có đổi)' : ''}.` + (r.missing.length ? ` Chưa có hình: ${r.missing.join(', ')}` : ''));
}
