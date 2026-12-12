/**
 * Cẩm nang 12 Islet của Starsea mùa Tuyết Rơi (Season of Snowfall) — trang #/starsea-tuyet-roi.
 *
 * Nguồn: cẩm nang ảnh của Niiyu.chan28, bản Việt hóa của TXH GAMING, đăng ở nhóm Facebook Petit Planet Vietnamese (12/2026).
 * Web KHÔNG dùng lại ảnh của cẩm nang: chỉ ghi lại danh sách (viết lại bằng lời mình), icon lấy từ wiki như cả web.
 * Tên sinh vật / tài nguyên đã đối chiếu với tên trang wiki (public/data/search.json). Chỗ cẩm nang ghi nhầm đã sửa theo icon:
 *  - Beach Islet: cẩm nang ghi "Deep-Sea Lobster" hai lần, ô thứ hai là Regal Thorny Oyster (giống ô tương ứng ở Lobster Islet).
 *  - "Hoa Violet / Pink Violet / Teal Violet" (Snowmine, Lobster) là Purple / Pink / Teal Stock trên wiki.
 *  - "Cây Thông" ở Snowmine cùng icon với Fir (Snowtide ghi "Cây Fir").
 * Món không có trang trên wiki (vd "Cây Việt Quất Lớn") để dạng chữ: { text: '…' }.
 */

export type IsletKind = 'insect' | 'freshwater' | 'sea' | 'shore';
export type Resource = string | { text: string };

export interface Islet {
  no: number;
  name: string;
  /** Nghĩa tên (tự dịch, chỉ để dễ hình dung) */
  nghia: string;
  creatures: Partial<Record<IsletKind, string[]>>;
  resources: Resource[];
  /** Cách giải đố máy hát (Gramophone), mỗi phần tử một bước */
  puzzle?: string[];
}

export const KIND_LABEL: Record<IsletKind, string> = {
  insect: 'Côn trùng',
  freshwater: 'Cá nước ngọt',
  sea: 'Cá biển',
  shore: 'Sinh vật bờ biển',
};

export const KIND_ORDER: IsletKind[] = ['freshwater', 'sea', 'shore', 'insect'];

const INSECTS = [
  'Kabuto Beetle', 'Azure Metallic Hedge Blue', 'Common Bluebottle', 'Forest Caterpillar Hunter', 'Green Tortoise Beetle', 'Bombardier Beetle',
  'Spotless Ladybug', 'Blushing Snail', 'Blue Dasher', 'Gold-Spotted Flower Chafer', 'Army Ant', 'Golden Emperor Moth',
  'Great Purple Hairstreak', 'Blizzard Leopard Gecko', 'White Scarab Beetle', 'Giant Hornet', 'Pale Grass Blue', 'Giant Land Snail',
];
const FW_TAIL = [
  'Mint Tetra', "Burton's Mouthbrooder", 'Lyretail Killifish', 'Redfin Pickerel', 'Shiro Utsuri Koi', 'Argus Snakehead',
  'Silver Arowana', 'Giant Freshwater Stingray', 'Whitespotted Pike', 'Blackspotted Pike', 'Noodlefish', 'Red Garra',
];
const FRESHWATER = ['Bluegill', 'Rice Fish', 'Sockeye Salmon', 'Red-Striped Perch', ...FW_TAIL];
const SEA_CORE = [
  'King Salmon', 'Orangeside Triggerfish', 'Half-And-Half Chromis', 'Leopard Flounder', 'Peacock Sole',
  'Bluespotted Ribbontail Ray', 'Round Ribbontail Ray', 'Peacock Flounder', 'Bluefin Tuna', 'Sheepshead Wrasse',
];
const SHORE_CORE = [
  'Whiteleg Shrimp', 'Calling Fiddler Crab', 'Stained Collector Urchin', 'True Lobster', 'Heart Cockle', 'Banded Coral Shrimp',
  'Crystal Crab', 'Electric Blue Hermit Crab', 'Green Abalone', 'Red Swimming Crab', 'Calico Box Crab', 'Deep-Sea Clawed Lobster',
  'Regal Thorny Oyster', 'Giant Isopod', 'Round Bald Crab',
];
const ADONIS = ['White Winter Adonis', 'Red Winter Adonis', 'Orange Winter Adonis'];
const BELLFLOWER = ['White Bellflower', 'Yellow Bellflower', 'Teal Bellflower'];
const STOCK = ['Purple Stock', 'Pink Stock', 'Teal Stock'];

export const ISLETS: Islet[] = [
  {
    no: 1, name: 'Snowmine Islet', nghia: 'mỏ tuyết',
    creatures: { insect: INSECTS },
    resources: ['Stone', 'Quartz', 'Iron Ore', 'Goldflux Ore', 'Heavenly Bamboo Shrub', ...STOCK, 'Yellow Daisy', 'Fir'],
  },
  {
    no: 2, name: 'Snowberry Islet', nghia: 'dâu tuyết',
    creatures: { freshwater: FRESHWATER, insect: INSECTS },
    resources: ['Blueberry', 'Strange Blueberry', 'Dreamcrown Blueberry', ...ADONIS, 'Blueberry Seeds', { text: 'Cây Việt Quất lớn' }, 'Stone'],
    puzzle: [
      'Đặt mấy quả Blueberry xuống gần bàn đố máy hát.',
      'Đưa từng quả vào đúng các ô trống của bàn đố.',
    ],
  },
  {
    no: 3, name: 'Countryside Islet', nghia: 'đồng quê',
    creatures: { insect: INSECTS },
    resources: [...BELLFLOWER, 'Heavenly Bamboo Shrub', 'Pink Mooncycle Rose', 'Plum Tree', 'Stone'],
  },
  {
    no: 4, name: 'Snowspring Islet', nghia: 'suối tuyết',
    creatures: { freshwater: FRESHWATER, insect: INSECTS },
    resources: ['Welcoming Pine', ...BELLFLOWER, { text: 'Hạt Welcoming Pine' }, 'Pink Mooncycle Rose', 'Stone'],
    puzzle: [
      'Nhặt một quả cầu tuyết.',
      'Mang tới bệ tượng chim cánh cụt rồi thả quả cầu tuyết vào bệ.',
    ],
  },
  {
    no: 5, name: 'Islet of Paths', nghia: 'lối mòn',
    creatures: {
      sea: ['Longtail Butterfly Ray', 'Regal Tang', 'Large Yellow Croaker', 'Barred Spinefoot', 'Clownfish', ...SEA_CORE, 'Pinktail Triggerfish', 'Brown-Marbled Grouper'],
    },
    resources: [...ADONIS, 'Pink Mooncycle Rose', 'Apple Tree', 'Stone', 'Broken Seashell'],
  },
  {
    no: 6, name: 'Little Pond Islet', nghia: 'hồ nhỏ',
    creatures: { freshwater: FRESHWATER },
    resources: ['Yellow Dwarf Dahlia', 'Orange Dwarf Dahlia', 'Teal Dwarf Dahlia', 'Pink Mooncycle Rose', 'Apple Tree', 'Stone'],
  },
  {
    no: 7, name: 'Pinespring Islet', nghia: 'suối thông',
    creatures: { freshwater: FRESHWATER, insect: INSECTS },
    resources: ['Welcoming Pine', ...ADONIS, { text: 'Hạt Welcoming Pine' }, 'Pink Mooncycle Rose', 'Stone'],
    puzzle: [
      'Đào cây Welcoming Pine non lên.',
      'Trồng sang ô đất trống phía sau nốt nhạc "Re".',
    ],
  },
  {
    no: 8, name: 'Beach Islet', nghia: 'bãi biển',
    creatures: { shore: [...SHORE_CORE.slice(0, 5), 'Flat Rock Crab', ...SHORE_CORE.slice(5, 13), 'Fire Urchin', ...SHORE_CORE.slice(13)] },
    resources: [...ADONIS, 'Heavenly Bamboo Shrub', 'White Daisy', 'White Winter Adonis Seeds', 'Orange Winter Adonis Seeds', 'Apple Tree', 'Stone', 'Broken Seashell'],
  },
  {
    no: 9, name: 'Snowfield Islet', nghia: 'đồng tuyết',
    creatures: { insect: INSECTS },
    resources: [...ADONIS, 'Heavenly Bamboo Shrub', 'White Daisy', 'Apple Tree', 'Stone'],
    puzzle: [
      'Lấy một quả cầu tuyết.',
      'Ném quả cầu vào tượng chim cánh cụt có cùng loại hoa với chỗ được đánh dấu trên đảo.',
    ],
  },
  {
    no: 10, name: 'Snowtide Islet', nghia: 'triều tuyết',
    creatures: {
      freshwater: ['Rice Fish', 'Shadow Bass', 'Red-Striped Perch', 'Spined Loach', ...FW_TAIL],
      sea: SEA_CORE,
    },
    resources: [...ADONIS, 'Heavenly Bamboo Shrub', 'White Daisy', 'Fir', 'Stone', 'Broken Seashell'],
  },
  {
    no: 11, name: 'Snowy Boardwalk Islet', nghia: 'lối ván tuyết',
    creatures: { freshwater: FRESHWATER, insect: INSECTS },
    resources: ['Yellow Dwarf Dahlia', 'Heavenly Bamboo Shrub', 'White Daisy', 'White Winter Adonis Seeds', 'Orange Winter Adonis Seeds', 'Apple Tree', 'Stone'],
    puzzle: [
      'Dọn sạch tuyết, rồi đẩy cột trụ ra sát mép.',
      'Đẩy quả cầu tuyết tới trước tượng băng.',
      'Đẩy tiếp quả cầu vào cái hộp phía trước tượng.',
    ],
  },
  {
    no: 12, name: 'Lobster Islet', nghia: 'tôm hùm',
    creatures: { shore: [...SHORE_CORE.slice(0, 5), 'Tuxedo Sea Urchin', ...SHORE_CORE.slice(5)] },
    resources: [...STOCK, 'White Daisy', 'Apple Tree', 'Stone', 'Broken Seashell'],
  },
];

/** Hàng xóm có thể gặp khi đi Starsea mùa này (theo cẩm nang: không có Islet riêng, cứ khám phá là gặp). */
export const SPECIAL_NEIGHBORS = ['Medowlyn', 'Rebella', 'Heyu'];

export const SOURCE = {
  post: 'https://www.facebook.com/groups/6205703542871974/permalink/29133904129625257/',
  author: 'Niiyu.chan28',
  translator: 'TXH GAMING',
};
