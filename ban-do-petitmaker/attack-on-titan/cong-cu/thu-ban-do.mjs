// Chạy thử script dựng bản đồ petitmaker ngay trên máy (giả trình duyệt). node thu-ban-do.mjs <script> <thư mục assets> [file ra]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
const [script, dir, out] = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.js'));
let saved = null;
const ctx = {
  performance: { getEntriesByType: () => files.map((f) => ({ name: 'https://petitmaker.cc/assets/' + f })) },
  fetch: async (u) => ({ text: async () => fs.readFileSync(path.join(dir, u.split('/').pop()), 'utf8') }),
  localStorage: { setItem: (k, v) => { saved = v; } },
  location: { reload: () => {} },
  setTimeout: () => {}, console, Math, JSON, Uint8Array, Set, Object, Array, Number, String,
};
vm.createContext(ctx);
const msg = await vm.runInContext(fs.readFileSync(script, 'utf8'), ctx);
console.log(msg);
const j = JSON.parse(saved);
if (out) fs.writeFileSync(out, saved);
// bản đồ chữ: mỗi ký tự 1 ô, lấy cách 2 hàng
const a = []; for (const t of j.cells.split(',')) { const m = t.match(/^(\d+)\*(.*)$/); const n = m ? +m[1] : 1, v = m ? m[2] : t; for (let i = 0; i < n; i++) a.push(v); }
const W = 169, occ = new Map();
for (const o of j.objects) { const c = o.catalogId; const ch = c.startsWith('building') ? 'H' : c.startsWith('ramp') ? '^' : c.startsWith('tree') ? 'T' : c.startsWith('path') ? '#' : null; if (ch) occ.set(o.y * W + o.x, ch); }
const rows = [];
for (let y = 2; y < 130; y += 2) { let s = ''; for (let x = 10; x < 160; x++) { const v = a[y * W + x]; const o = occ.get(y * W + x); s += v.startsWith('t2') ? '~' : o === 'H' || o === '^' ? o : v.startsWith('t1:') ? (+v.split(':')[1] >= 3 ? String(+v.split(':')[1]) : o === '#' ? '#' : '-') : o === '#' ? '#' : o === 'T' ? 't' : '.'; } rows.push(s); }
console.log(rows.join('\n'));
// tự kiểm nền phẳng: chân món + 1 ô phải/dưới cùng độ cao (trừ cầu thang)
const el = (x, y) => { const v = a[y * W + x]; return v.startsWith('t2') ? 'w' : v.startsWith('t1:') ? +v.split(':')[1] : 0; };
let bad = 0; const badK = {};
for (const o of j.objects) { if (o.catalogId.startsWith('ramp')) continue; let [w, h] = (globalThis.SZ?.[o.catalogId]) || [o.catalogId.startsWith('building') ? (o.catalogId === 'building-myhouse' ? 5 : 4) : 1, o.catalogId.startsWith('building') ? 5 : 1];
  let ok = true; for (let yy = o.y; yy <= o.y + h; yy++) for (let xx = o.x; xx <= o.x + w; xx++) if (el(xx, yy) !== o.elevation) ok = false;
  if (!ok) { bad++; badK[o.catalogId] = (badK[o.catalogId] || 0) + 1; } }
console.log('KIEM nen phang: sai', bad, JSON.stringify(badK));
