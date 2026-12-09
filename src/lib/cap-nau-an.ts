import { vals, type Row } from './data';

/**
 * Cấp kỹ năng nấu ăn (Cooking Skill) theo bảng trên trang wiki "Cooking" (script lưu ở nau-an.json → skill):
 * cấp 1–4 mở món thường ngày (wiki gọi "Simple Dishes"), 5–7 Món Chủ Đạo, 8–9 Món Đãi Khách; cấp 10 chỉ nhận danh hiệu.
 * Tên nhóm món theo game bản tiếng Việt (ảnh sách công thức, 12/2026): Món Chủ Đạo, Món Đãi Khách, Bí Quyết; "món thường ngày" chưa thấy tên game.
 * Wiki chỉ ghi mỗi cấp mở thêm BAO NHIÊU món, không ghi món nào → web chia theo nhóm cấp (theo phân loại món).
 * Món Bí Quyết không có trong bảng cấp → nhóm riêng. Wiki đổi mốc cấp thì sửa `from` / `to` ở đây (bảng trên trang Nấu ăn tự cập nhật).
 */
export interface CookTier { id: string; from: number | null; to: number | null; label: string; dish: string; categories: string[] }

export const COOK_TIERS: CookTier[] = [
  { id: '1-4', from: 1, to: 4, label: 'Cấp 1–4', dish: 'Món thường ngày', categories: ['Everyday Dishes'] },
  { id: '5-7', from: 5, to: 7, label: 'Cấp 5–7', dish: 'Món Chủ Đạo', categories: ['Signature Dishes', 'Signature Dish'] },
  { id: '8-9', from: 8, to: 9, label: 'Cấp 8–9', dish: 'Món Đãi Khách', categories: ['Banquet Dishes'] },
  { id: 'bi-truyen', from: null, to: null, label: 'Không theo cấp', dish: 'Bí Quyết', categories: ['Secret Dishes'] },
];

export const tierOf = (r: Row): CookTier | undefined => {
  const c = vals(r, 'category')[0];
  return c ? COOK_TIERS.find((t) => t.categories.includes(c)) : undefined;
};

/** Nhãn bộ lọc "Cấp nấu ăn" ở danh sách Món ăn (giữ nguyên chữ trên đường dẫn, vd ?cap=Cấp 1–4). */
export const tierFilterLabel = (t: CookTier) => (t.from ? t.label : 'Bí Quyết (không theo cấp)');

export interface SkillLevel { level: number; next: number | null; total: number | null; title: string; unlock: string[] }

const DISH_KIND: Record<string, string> = { Simple: 'thường ngày', Signature: 'Chủ Đạo', Banquet: 'Đãi Khách' };
/** Dịch dòng "mở khoá" của bảng Cooking Skill; câu lạ thì để nguyên tiếng Anh. */
export function unlockVi(s: string): string {
  let m = /^Can discover (\w+) Dishes$/i.exec(s);
  if (m) return `Bắt đầu học được món ${DISH_KIND[m[1]] ?? m[1]}`;
  m = /^(\d+) new (\w+) Dishes to discover$/i.exec(s);
  if (m) return `Thêm ${m[1]} món ${DISH_KIND[m[2]] ?? m[2]} mới để học`;
  if (/^Chance to cook higher-quality dishes$/i.test(s)) return 'Có cơ hội nấu ra món độ hiếm cao hơn';
  if (/^Increased chance to cook higher-quality dishes$/i.test(s)) return 'Tăng cơ hội nấu ra món độ hiếm cao hơn';
  if (/^Freestyle Cooking unlocked$/i.test(s)) return 'Mở Freestyle Cooking (nấu tự do)';
  if (/^Chance to cook a Miracle Feast$/i.test(s)) return 'Có cơ hội nấu ra món Đại Tiệc Kỳ Tích';
  if (/^Increased chance to cook a Miracle Feast$/i.test(s)) return 'Tăng cơ hội nấu ra món Đại Tiệc Kỳ Tích';
  m = /^Obtain Title: (.+)$/i.exec(s);
  if (m) return `Nhận danh hiệu ${m[1]}`;
  return s;
}
