/**
 * Hướng dẫn xây "Ao cá 8 hồ + bãi bắt côn trùng" — trang #/huong-dan/ao-ca-8-ho (src/pages/AoCa8Ho.tsx).
 *
 * Nguồn: bộ ảnh hướng dẫn của weep (UID 800290047, facebook.com/Th1nhNg0), người dùng gửi 12/2026.
 * Web KHÔNG dùng lại ảnh: tự vẽ bản đồ từ số đo trong ảnh, viết lại bằng lời mình, có ghi nguồn.
 *
 * Hai lưới trong game (người dùng phát hiện khi xây thử, 12/2026):
 *  - Ô ĐẤT (công cụ địa hình: nâng / hạ / nước): nền 54×54 ô đất, đánh số cột c, hàng r từ 1 đến 54.
 *  - Ô NỀN (công cụ lát nền, đặt hoa / cây / đồ): lệch nửa ô so với ô đất. Nền 54 ô đất chứa 53 ô nền nguyên
 *    + nửa ô mỗi mép → có một ô nền chính giữa, nằm đè lên đường kẻ đất thứ 27.
 * Toạ độ trong file: ô đất (c, r) chiếm đoạn [c−1, c] × [r−1, r]; ô nền tính bằng tâm (u, v) theo cùng đơn vị,
 * tâm bản đồ là (27, 27). Ô nền cách ô giữa (dx, dy) ô → tâm (27 ∓ dx, 27 ∓ dy).
 *
 * Mức chắc chắn: bước 1, 2, 5 đã đối chiếu với ảnh và với người dùng xây thử; bước 3, 4, 6, 7 đo từ ảnh
 * (verified: false → trang ghi "đang kiểm chứng"). Người dùng gửi ảnh xây thật thì sửa số ở đây và đổi verified.
 */

export const N = 54;

export type TerrainKind = 'wall' | 'side' | 'corner' | 'cap' | 'fall';
export type FloorKind = 'path' | 'plaza' | 'bed' | 'flower' | 'tree' | 'bush';

/** Bước làm ra từng loại ô (để tô đậm bước đang xem, mờ bước khác) */
export const TERRAIN_STEP: Record<TerrainKind, number> = { wall: 4, side: 5, corner: 6, cap: 7, fall: 7 };
export const FLOOR_STEP: Record<FloorKind, number> = { path: 2, plaza: 2, bed: 3, flower: 3, tree: 3, bush: 3 };

export const TERRAIN_LABEL: Record<TerrainKind, string> = {
  wall: 'Tường chữ L — đắp lên tầng 5 (cao hơn đảo 2 tầng)',
  side: 'Hồ cạnh — đào xuống tầng 2 rồi đổ nước',
  corner: 'Hồ góc — vẽ nước trên mặt tầng 3, không đào',
  cap: 'Đầu thác — đắp lên tầng 4, giữ đất',
  fall: 'Thác — đắp lên tầng 4 rồi vẽ nước',
};
export const FLOOR_LABEL: Record<FloorKind, string> = {
  path: 'Đường lát nền',
  plaza: 'Sân giữa 3×3 (lát nền)',
  bed: 'Luống hoa — lát đất nâu',
  flower: 'Hoa',
  tree: 'Cây',
  bush: 'Bụi cây',
};

/** Gập toạ độ về góc trên trái (bản đồ đối xứng cả hai chiều) */
const fold = (k: number) => (k <= 27 ? k : 55 - k);

/** Đoạn đắp thác trên hàng mép: [đầu, cuối] (đầu và cuối là bờ đất, giữa là nước) — đo từ ảnh bước 7 */
const FALL_SEGMENTS: [number, number][] = [[9, 15], [20, 35], [40, 46]];
function edgeKind(k: number): TerrainKind | null {
  for (const [a, b] of FALL_SEGMENTS) if (k >= a && k <= b) return k === a || k === b ? 'cap' : 'fall';
  return null;
}
/** Hồ góc trên trái (gập toạ độ): dải rộng 6 ôm góc, góc ngoài cắt chéo (c + r < 10 là cỏ), góc trong thêm bậc thang (c + r ≤ 18) */
function cornerTL(c: number, r: number): boolean {
  if (c <= 7 && r <= 7 && c + r < 10) return false;
  return (r >= 2 && r <= 7 && c >= 2 && c <= 16) || (c >= 2 && c <= 7 && r >= 2 && r <= 16) || (c >= 8 && c <= 10 && r >= 8 && r <= 10 && c + r <= 18);
}
/** Hai tường chữ L ở góc trên trái (gập toạ độ), dày 1 ô, mỗi cạnh 4 ô — đo từ ảnh bước 4 */
function wallTL(c: number, r: number): boolean {
  return (r === 15 && c >= 18 && c <= 21) || (c === 21 && r >= 15 && r <= 18) || (c === 15 && r >= 18 && r <= 21) || (r === 21 && c >= 15 && c <= 18);
}

/** Loại ô đất tại cột c, hàng r (1–54); null = nền tầng 3 để nguyên */
export function terrainAt(c: number, r: number): TerrainKind | null {
  if (r === 1 || r === N) return edgeKind(c);
  if (c === 1 || c === N) return edgeKind(r);
  if (((r >= 2 && r <= 7) || (r >= 48 && r <= 53)) && c >= 19 && c <= 36) return 'side';
  if (((c >= 2 && c <= 7) || (c >= 48 && c <= 53)) && r >= 19 && r <= 36) return 'side';
  const fc = fold(c), fr = fold(r);
  if (cornerTL(fc, fr)) return 'corner';
  if (wallTL(fc, fr)) return 'wall';
  return null;
}

export interface FloorCell { kind: FloorKind; u: number; v: number; dx: number; dy: number }

/** Mọi ô nền (đường, sân, luống, hoa, cây, bụi). Ô có hoa / cây / bụi đặt trên đường hoặc luống thì có 2 phần tử (nền + vật). */
export function floorCells(): FloorCell[] {
  const out = new Map<string, FloorCell>();
  const put = (kind: FloorKind, dx: number, dy: number) => {
    for (const sx of [1, -1]) for (const sy of [1, -1]) {
      const u = 27 - sx * dx, v = 27 - sy * dy;
      const layer = kind === 'path' || kind === 'plaza' || kind === 'bed' ? 'nen' : 'vat';
      out.set(`${layer}:${u}:${v}`, { kind, u, v, dx: Math.abs(dx), dy: Math.abs(dy) });
    }
  };
  // Bước 2: sân 3×3 + 4 nhánh, mỗi nhánh 19 ô nền tính từ ô giữa
  for (let a = 0; a <= 1; a++) for (let b = 0; b <= 1; b++) put('plaza', a, b);
  for (let d = 2; d <= 19; d++) { put('path', d, 0); put('path', 0, d); }
  // Bước 3 (một góc, lật ra 4 góc). Trên mỗi nhánh: cây–hoa–bụi ở ô 18–17–16 và bụi–hoa–cây ở ô 11–10–9
  for (const [d, k] of [[18, 'tree'], [17, 'flower'], [16, 'bush'], [11, 'bush'], [10, 'flower'], [9, 'tree']] as [number, FloorKind][]) { put(k, d, 0); put(k, 0, d); }
  // 4 luống hoa mỗi góc: [dx từ, dx tới, dy từ, dy tới]
  for (const [x0, x1, y0, y1] of [[8, 13, 15, 16], [3, 4, 6, 14], [15, 16, 8, 13], [6, 14, 3, 4]]) {
    for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) { put('bed', x, y); put('flower', x, y); }
  }
  // 2 cụm cây mỗi góc: cây giữa, 3 hoa quanh, 1 bụi phía trong
  for (const [cx, cy, ix, iy] of [[5, 18, 0, -1], [18, 5, -1, 0]]) {
    put('tree', cx, cy);
    put('flower', cx + 1 * (iy ? 1 : 0), cy + 1 * (ix ? 1 : 0));
    put('flower', cx - 1 * (iy ? 1 : 0), cy - 1 * (ix ? 1 : 0));
    put('flower', cx + ix, cy + iy);
    put('bush', cx + 2 * ix, cy + 2 * iy);
  }
  // 2 bụi chéo ở chỗ hở giữa hai tường chữ L
  put('bush', 7, 8); put('bush', 8, 7);
  return [...out.values()];
}

export interface BuildStep {
  no: number;
  title: string;
  tool: 'dat' | 'nen';
  short: string;
  lines: string[];
  verified: boolean;
}

export const STEPS: BuildStep[] = [
  {
    no: 1, title: 'Nâng nền', tool: 'dat', short: '54×54 ô đất lên tầng 3', verified: true,
    lines: [
      'Dùng công cụ địa hình, nâng một khối 54×54 ô đất lên tầng 3.',
      'Nâng cả miếng thành một mặt phẳng, không phải chỉ đắp tường bao quanh. Xong thì bên trong không còn bậc nào ở mép.',
      'Đếm bằng ô đất. Đừng đếm bằng ô lát nền (lệch nửa ô, xem khung "Hai loại ô" ở trên).',
    ],
  },
  {
    no: 2, title: 'Kẻ đường', tool: 'nen', short: 'Chữ thập, mỗi phía 19 ô nền', verified: true,
    lines: [
      'Tìm ô nền giữa: sát mép có nửa ô nền, bỏ qua; đếm 26 ô nền nguyên, ô thứ 27 là ô giữa. Đếm từ mép đối diện cũng phải ra đúng ô đó.',
      'Lát sân 3×3 quanh ô giữa (sân có thể khác loại gạch với đường).',
      'Từ ô giữa kẻ ra 4 phía, mỗi phía 19 ô nền (ô đầu tiên nằm trong sân). Đầu mỗi nhánh cách mép 7 ô nền nguyên + nửa ô.',
      'Đường nằm ngang mặt đất tầng 3, không nâng, không đào. Nên chọn loại lối đi có biểu tượng mầm cây: bước 3 trồng cây, hoa lên trên đường (lát thử 1 ô rồi trồng thử 1 bông cho chắc).',
    ],
  },
  {
    no: 3, title: 'Đặt cây', tool: 'nen', short: 'Hoa, cây, bụi — làm 1 góc, lật 4 góc', verified: false,
    lines: [
      'Làm xong một góc rồi lật đối xứng ra 3 góc còn lại. Số ô dưới đây đếm bằng ô nền, tính từ ô giữa.',
      'Trên mỗi nhánh đường: ô 18–17–16 là cây – hoa – bụi; ô 11–10–9 là bụi – hoa – cây.',
      'Mỗi góc 4 luống đất nâu trồng kín hoa: 2 luống ngang (6×2 và 9×2), 2 luống dọc (2×9 và 2×6).',
      'Mỗi góc 2 cụm cây: 1 cây ở giữa, 3 hoa quanh, 1 bụi phía trong (về phía tâm đảo).',
      'Mỗi góc 2 bụi đặt chéo nhau, nằm ở chỗ hở giữa hai tường chữ L (bước 4).',
    ],
  },
  {
    no: 4, title: 'Tường chữ L', tool: 'dat', short: 'Cao hơn đảo 2 tầng', verified: false,
    lines: [
      'Mỗi góc 2 tường chữ L, dày 1 ô đất, mỗi cạnh 4 ô. Đắp cao hơn mặt đảo 2 tầng (lên tầng 5).',
      'Hai chữ L ôm thành một khung vuông 7×7 hở 2 góc; 2 bụi chéo của bước 3 nằm ở góc hở phía tâm đảo.',
      'Tường làm khu giữa đảo có chỗ khuất, hợp với cây, hoa, bụi xung quanh để bắt côn trùng.',
    ],
  },
  {
    no: 5, title: 'Hồ cạnh', tool: 'dat', short: '4 hồ 18×6 xuống tầng 2', verified: true,
    lines: [
      'Chừa nguyên 1 hàng ô đất sát mép ngoài (bước 7 đắp thác ở hàng này).',
      'Mỗi cạnh một hồ 18×6 ô đất nằm giữa: dọc theo mép là 18 ô – hồ 18 ô – 18 ô. Hồ trên: hàng 2–7, cột 19–36; hồ dưới: hàng 48–53; hồ trái / phải: cột 2–7 / 48–53, hàng 19–36.',
      'Đào xuống tầng 2 rồi đổ nước. Hồ tầng 2 cho cá đồng bằng.',
      'Kiểm tra: hồ nằm cân hai bên nhánh đường (9 ô mỗi bên tính từ đường kẻ đất ở giữa nhánh).',
    ],
  },
  {
    no: 6, title: 'Hồ góc', tool: 'dat', short: 'Chữ L rộng 6, giữ tầng 3', verified: false,
    lines: [
      'Mỗi góc một hồ chữ L rộng 6 ô đất ôm sát góc (vẫn chừa hàng mép). Góc ngoài và góc trong cắt bậc thang chéo cho tròn góc.',
      'Hai đầu hồ góc dừng cách hồ cạnh 2 ô đất, chừa lối đất để đứng câu.',
      'Vẽ nước ngay trên mặt tầng 3, không đào. Hồ tầng 3 cho cá núi cao.',
    ],
  },
  {
    no: 7, title: 'Thác nước', tool: 'dat', short: 'Đắp mép tầng 4, 12 thác', verified: false,
    lines: [
      'Trên hàng mép, đắp lên tầng 4 các đoạn: 7 ô ở mỗi nhánh hồ góc (cột 9–15 và 40–46 ở mép trên / dưới, hàng tương ứng ở mép trái / phải) và 16 ô ở mỗi hồ cạnh (cột 20–35).',
      'Vẽ nước lên phần giữa mỗi đoạn: 5 ô (hồ góc) và 14 ô (hồ cạnh). Ô đầu và ô cuối mỗi đoạn giữ đất làm bờ.',
      'Nước từ mép tầng 4 đổ xuống hồ thành thác: 12 thác, hồ nào cũng có thác đổ vào nên hồ nào cũng có cá dưới thác.',
    ],
  },
];

export const WHY = [
  { title: '8 hồ xếp vòng', text: 'Hồ núi cao (góc) và hồ đồng bằng (cạnh) xen kẽ nhau. Đi một vòng quanh đảo là câu đủ cả hai loại.' },
  { title: '12 thác nước', text: 'Thác đổ vào cả 8 hồ, nên hồ nào cũng có thêm cá dưới thác: mỗi hồ 3 loại cá.' },
  { title: 'Đứng bờ là câu', text: 'Giữa các hồ có lối đất, đi vòng quanh và câu ngay từ bờ.' },
  { title: 'Giữa đảo bắt côn trùng', text: 'Cây, hoa, bụi và tường chữ L là chỗ côn trùng xuất hiện, gom lại một khu.' },
];

/** 4 loại cá trong ao ↔ "Habitat" của cá trên wiki (creatures.json); hồ nào ra loại nào theo thiết kế của hướng dẫn gốc */
export const FISH_TYPES = [
  { habitat: 'River', name: 'Cá sông', ponds: 'cả 8 hồ' },
  { habitat: 'Lowland Lake', name: 'Cá đồng bằng', ponds: '4 hồ cạnh, tầng 2' },
  { habitat: 'Mountain Lake', name: 'Cá núi cao', ponds: '4 hồ góc, tầng 3' },
  { habitat: 'Waterfall Downstream', name: 'Cá dưới thác', ponds: 'chỗ thác đổ vào, cả 8 hồ' },
];

/** Côn trùng ở khu giữa đảo ↔ "Habitat" trên wiki */
export const BUG_TYPES = [
  { habitat: 'Near Flowers', name: 'Gần hoa', where: 'Luống hoa, hoa quanh cây' },
  { habitat: 'Near Shrubs', name: 'Gần bụi', where: 'Bụi cây' },
  { habitat: 'Tree Trunk', name: 'Thân cây', where: 'Cây trên đường và trong cụm' },
  { habitat: 'Near Cliffs', name: 'Gần vách', where: 'Tường chữ L' }, // hiện chỉ có đặc sản Islet → trang tự ẩn nhóm rỗng
  { habitat: 'Grassland', name: 'Bãi cỏ', where: 'Mặt cỏ còn trống' },
];

export const SOURCE = {
  author: 'weep',
  uid: '800290047',
  link: 'https://www.facebook.com/Th1nhNg0',
};
