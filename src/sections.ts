import { range, str, vals, numberOf, qualityRank, fmt, type Row } from './lib/data';
import { COOK_TIERS, tierOf, tierFilterLabel } from './lib/cap-nau-an';

export interface Field {
  label: string;
  /** Lấy chữ hiển thị; mặc định là các giá trị của trường `key` nối bằng dấu phẩy. */
  get?: (r: Row) => string;
  key?: string;
  /** Giá trị là tên một trang / món khác → hiện thành liên kết (nếu web có trang đó). */
  link?: boolean;
}
/** order: thứ tự cố định của các giá trị (không có thì sắp theo số món, nhiều trước). */
export interface Filter { key: string; label: string; get?: (r: Row) => string[]; order?: string[] }
export interface Sort { id: string; label: string; cmp: (a: Row, b: Row) => number }

export interface Section {
  id: string;           // đường dẫn: #/<id>
  file: string;         // tên bảng dữ liệu (public/data/<file>.json)
  label: string;
  icon: string;         // ảnh trên wiki dùng làm biểu tượng
  blurb: string;
  /** Dòng phụ dưới tên trên thẻ; `t` dịch chữ wiki theo ngôn ngữ đang chọn. */
  subtitle: (r: Row, t: (s: string) => string) => string;
  filters: Filter[];
  sorts: Sort[];
  details: Field[];
}

/** Các giá trị của một trường, đã dịch, nối bằng dấu phẩy. */
const tv = (r: Row, key: string, t: (s: string) => string) => vals(r, key).map(t).join(', ');

const byName = (a: Row, b: Row) => a.page_name.localeCompare(b.page_name);
const byNum = (a: Row, b: Row) => (numberOf(a, 'number') ?? 1e9) - (numberOf(b, 'number') ?? 1e9) || byName(a, b);
const bySell = (a: Row, b: Row) => (numberOf(b, 'sell') ?? -1) - (numberOf(a, 'sell') ?? -1) || byName(a, b);
const byQuality = (a: Row, b: Row) => qualityRank(b.quality) - qualityRank(a.quality) || byName(a, b);

const SORT_NAME: Sort = { id: 'ten', label: 'Tên A → Z', cmp: byName };
const SORT_NUM: Sort = { id: 'so', label: 'Số thứ tự', cmp: byNum };
const SORT_SELL: Sort = { id: 'gia', label: 'Giá bán cao nhất', cmp: bySell };
const SORT_QUALITY: Sort = { id: 'hiem', label: 'Độ hiếm cao nhất', cmp: byQuality };

const Q: Filter = { key: 'quality', label: 'Độ hiếm' };
const SOURCE: Field = { label: 'Cách có', key: 'source', link: true };
const SELL: Field = { label: 'Giá bán', get: (r) => range(r, 'sell') };
const NUMBER: Field = { label: 'Số thứ tự', key: 'number' };

export const SECTIONS: Section[] = [
  {
    id: 'sinh-vat',
    file: 'creatures',
    label: 'Sinh vật',
    icon: 'Kabuto Beetle Icon.png',
    blurb: 'Cá, côn trùng, sinh vật bờ biển: nơi sống, giờ xuất hiện, thời tiết, giá bán.',
    subtitle: (r, t) => [tv(r, 'habitat', t), tv(r, 'time', t)].filter(Boolean).join(' · '),
    filters: [Q, { key: 'category', label: 'Nhóm' }, { key: 'type', label: 'Loài' }, { key: 'habitat', label: 'Nơi sống' },
      { key: 'distribution', label: 'Khu vực' }, { key: 'time', label: 'Thời gian' }, { key: 'weather', label: 'Thời tiết' }],
    sorts: [SORT_NUM, SORT_NAME, SORT_SELL, SORT_QUALITY],
    details: [NUMBER, { label: 'Nhóm', key: 'category' }, { label: 'Loài', key: 'type' }, { label: 'Nơi sống', key: 'habitat' },
      { label: 'Khu vực', key: 'distribution' }, { label: 'Thời gian', key: 'time' }, { label: 'Thời tiết', key: 'weather' },
      { label: 'Kích thước', get: (r) => (r.min_size != null ? `${fmt(Number(r.min_size))} – ${fmt(Number(r.max_size))}` : '') },
      SELL, { label: 'Điểm Folio', get: (r) => range(r, 'folio_score') }, { label: 'Thuộc bộ', key: 'group', link: true }],
  },
  {
    id: 'noi-that',
    file: 'furniture',
    label: 'Nội thất',
    icon: 'Hexia Meadow Rug Icon.png',
    blurb: 'Đồ trang trí nhà và đảo: bộ, kích thước, màu, chất liệu, nơi mua.',
    subtitle: (r, t) => [tv(r, 'type', t), str(r, 'size')].filter(Boolean).join(' · '),
    filters: [Q, { key: 'category', label: 'Phân loại' }, { key: 'type', label: 'Kiểu' }, { key: 'set', label: 'Bộ' },
      { key: 'size', label: 'Kích thước' }, { key: 'color', label: 'Màu' }, { key: 'material', label: 'Chất liệu' }, { key: 'source', label: 'Cách có' }],
    sorts: [SORT_NAME, SORT_NUM, SORT_SELL, SORT_QUALITY],
    details: [NUMBER, { label: 'Phân loại', key: 'category' }, { label: 'Kiểu', key: 'type' }, { label: 'Bộ', key: 'set', link: true },
      { label: 'Kích thước', key: 'size' }, { label: 'Màu', key: 'color' }, { label: 'Chất liệu', key: 'material' },
      { label: 'Điểm Folio', key: 'folio_score' }, SELL, SOURCE, { label: 'Thẻ cảm hứng', key: 'inspo_source' },
      { label: 'Đặt trong nhà', key: 'in_area' }, { label: 'Đặt ngoài trời', key: 'out_area' }],
  },
  {
    id: 'quan-ao',
    file: 'clothing',
    label: 'Quần áo',
    icon: 'Hardy Craftsman Top Icon.png',
    blurb: 'Trang phục, phụ kiện, kiểu tóc: phong cách, màu, bộ đồ, nơi mua.',
    subtitle: (r, t) => [tv(r, 'type', t), tv(r, 'style', t)].filter(Boolean).join(' · '),
    filters: [Q, { key: 'category', label: 'Phân loại' }, { key: 'type', label: 'Kiểu' }, { key: 'style', label: 'Phong cách' },
      { key: 'color', label: 'Màu' }, { key: 'material', label: 'Chất liệu' }, { key: 'set', label: 'Bộ' }, { key: 'source', label: 'Cách có' }],
    sorts: [SORT_NAME, SORT_QUALITY, SORT_SELL],
    details: [NUMBER, { label: 'Phân loại', key: 'category' }, { label: 'Kiểu', key: 'type' }, { label: 'Phong cách', key: 'style' },
      { label: 'Bộ', key: 'set', link: true }, { label: 'Màu', key: 'color' }, { label: 'Chất liệu', key: 'material' },
      { label: 'Hợp với', key: 'nmatch', link: true }, SELL, SOURCE],
  },
  {
    id: 'mon-an',
    file: 'dishes',
    label: 'Món ăn',
    icon: 'Aromatic Fruit Tea Icon.png',
    blurb: 'Công thức nấu, dụng cụ, thể lực hồi lại và hiệu ứng của từng món.',
    subtitle: (r, t) => [tv(r, 'kitchenware', t), r.strength ? `+${r.strength} thể lực` : ''].filter(Boolean).join(' · '),
    filters: [Q, { key: 'category', label: 'Phân loại' }, { key: 'type', label: 'Kiểu món' }, { key: 'kitchenware', label: 'Dụng cụ nấu' },
      { key: 'cuisine', label: 'Ẩm thực' }, { key: 'effect', label: 'Hiệu ứng' },
      { key: 'ingredient', label: 'Nguyên liệu', get: (r) => ingredientsOf(r).flat() },
      { key: 'cap', label: 'Cấp nấu ăn', order: COOK_TIERS.map(tierFilterLabel), get: (r) => { const c = tierOf(r); return c ? [tierFilterLabel(c)] : []; } }],
    sorts: [SORT_NUM, SORT_NAME, { id: 'the-luc', label: 'Thể lực nhiều nhất', cmp: (a, b) => (Number(b.strength) || 0) - (Number(a.strength) || 0) || byName(a, b) }, SORT_QUALITY],
    details: [NUMBER, { label: 'Phân loại', key: 'category' }, { label: 'Kiểu món', key: 'type' }, { label: 'Dụng cụ nấu', key: 'kitchenware' },
      { label: 'Thể lực', get: (r) => (r.strength ? `+${r.strength}` : '') }, { label: 'Hiệu ứng', key: 'effect' },
      { label: 'Ẩm thực', key: 'cuisine' }, { label: 'Món yêu thích của', key: 'favorite', link: true },
      { label: 'Học công thức từ', key: 'recipe_source', link: true }, SELL, SOURCE],
  },
  {
    id: 'vat-pham',
    file: 'items',
    label: 'Vật phẩm',
    icon: 'Plum Icon.png',
    blurb: 'Cây trồng, hoa, hạt giống, nguyên liệu, tiền tệ và vật phẩm khác.',
    subtitle: (r, t) => [tv(r, 'category', t), tv(r, 'type', t)].filter(Boolean).join(' · '),
    filters: [Q, { key: 'category', label: 'Phân loại' }, { key: 'type', label: 'Kiểu' }, { key: 'source', label: 'Cách có' }],
    sorts: [SORT_NAME, SORT_NUM, SORT_QUALITY],
    details: [NUMBER, { label: 'Phân loại', key: 'category' }, { label: 'Kiểu', key: 'type' },
      { label: 'Thể lực', get: (r) => (r.strength ? `+${r.strength}` : '') }, SELL, SOURCE],
  },
  {
    id: 'bo-suu-tap',
    file: 'sets',
    label: 'Bộ sưu tập',
    icon: 'Cloudherder Furniture Set.png',
    blurb: 'Bộ nội thất, bộ trang phục, bộ sinh vật: gồm những món nào, thưởng gì.',
    subtitle: (r, t) => [tv(r, 'type', t), r.reward ? `Thưởng ${r.reward_amount ?? ''} ${r.reward}`.replace('  ', ' ') : ''].filter(Boolean).join(' · '),
    filters: [{ key: 'type', label: 'Loại bộ' }, Q, { key: 'reward', label: 'Phần thưởng' }, { key: 'source', label: 'Cách có' }],
    sorts: [SORT_NAME, SORT_QUALITY],
    details: [{ label: 'Loại bộ', key: 'type' }, { label: 'Phần thưởng', get: (r) => (r.reward ? `${r.reward_amount ?? ''} ${r.reward}`.trim() : '') }, SOURCE],
  },
];

export const NEIGHBOR_SECTION = { id: 'hang-xom', file: 'neighbors', label: 'Hàng xóm', icon: 'Glenn Icon.png' };
export const BANNER_SECTION = { id: 'banner', label: 'Banner', icon: 'Curio Sea Whistle Icon.png' };
export const CODE_SECTION = { id: 'code', label: 'Code game', icon: 'Furniture Gift Box Icon.png' };
export const GUIDE_SECTION = { id: 'huong-dan', label: 'Hướng dẫn', icon: 'DIY Bench Icon.png' };
export const TIPS_SECTION = { id: 'meo', label: 'Mẹo', icon: 'Luca Icon.png' };
export const FAQ_SECTION = { id: 'hoi-dap', label: 'Hỏi đáp', icon: 'Trixie Icon.png' };
export const BREED_SECTION = { id: 'lai-hoa', label: 'Lai hoa', icon: 'Mauve Mooncycle Rose Icon.png' };
export const COOK_SECTION = { id: 'nau-an', label: 'Nấu ăn', icon: 'Cooking Pot Icon.png' };
export const STARSEA_SECTION = { id: 'starsea-tuyet-roi', label: 'Starsea Tuyết Rơi', icon: 'Welcoming Pine Icon.png' };
export const SYNC_SECTION = { id: 'dong-bo', label: 'Đồng bộ', icon: 'Cherrywood Planet Box Icon.png' };
export const FEEDBACK_SECTION = { id: 'gop-y', label: 'Góp ý', icon: 'Wooden A-Frame Chalkboard Icon.png' };
export const INFO_SECTION ={ id: 'thong-tin', label: 'Thông tin', icon: 'Floradise Letter Box Icon.png' };

export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);
export const sectionByFile = (file: string) => SECTIONS.find((s) => s.file === file);

/** Nguyên liệu của món: mỗi ô là danh sách lựa chọn. */
export function ingredientsOf(r: Row): string[][] {
  const ing = r.ingredients as { options: string[]; quality: string | null }[] | undefined;
  return (ing ?? []).map((i) => i.options.map((o) => (i.quality ? `${o} (${i.quality})` : o)));
}

export { vals };
