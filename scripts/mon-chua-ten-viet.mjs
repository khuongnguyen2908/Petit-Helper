// In tên các món ăn wiki chưa có tên Việt chính thức (mỗi dòng một món).
// Tên Việt chính thức = public/dich/vi-ten.json mục "game" hoặc public/data/ten-vi.json (tên Việt trên wiki); mục "tam" (AI tạm dịch) không tính.
// scripts/tu-dong-cap-nhat.ps1 gọi sau khi lấy dữ liệu để ghi vào nhật ký — món mới thì ghép tên tay (xem GHI-CHU-LAM-TIEP.md).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p, fb) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')); } catch { return fb; } };

const dishes = read('public/data/dishes.json', []);
const wiki = read('public/data/ten-vi.json', {});
const game = read('public/dich/vi-ten.json', {}).game ?? {};
// Món "Miracle Feast …" / "Mysterious …" là món đặc biệt không có trong sách công thức — bỏ qua
// Món đã biết là chưa có tên (không thấy trong ảnh sách công thức 09/12/2026) — bỏ qua để nhật ký khỏi lặp; có tên thì xoá khỏi đây.
const DA_BIET = new Set(['Grilled Shrimp & Lobster Fruit Platter']);
const skip = (n) => /^(Miracle Feast|Mysterious)\b/.test(n) || DA_BIET.has(n);
for (const d of dishes) {
  const n = d.page_name;
  if (!skip(n) && !game[n] && !wiki[n]) console.log(n);
}
