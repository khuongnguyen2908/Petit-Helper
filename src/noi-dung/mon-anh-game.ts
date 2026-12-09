/**
 * Công thức theo ảnh sách công thức trong game bản tiếng Việt (người chơi chia sẻ ở nhóm Facebook Petit Planet Vietnamese, 12/2026).
 * - KHAC_WIKI: món wiki có nhưng ảnh game ghi khác (nguyên liệu / hiệu ứng) → dòng "Ảnh game ghi: …" dưới công thức (components/NauAn.tsx).
 *   Web so với dishes.json mỗi lần mở: wiki sửa cho khớp thì dòng đó tự ẩn, không cần xoá tay.
 * - MON_ANH_GAME: món wiki chưa có trang → nhóm cuối trang Nấu ăn. Tự ẩn khi có món wiki cùng tên Việt; wiki thêm món mới (tên Anh)
 *   thì ghép tay: thêm "tên Anh": "tên Việt" vào public/dich/vi-ten.json mục "game".
 * Nguyên liệu ghi bằng tên Anh của wiki (để có icon); độ hiếm Rare = Đặc Biệt, Stellar = Cao Cấp.
 * Hiệu ứng: món wiki ghi tên Anh (vd "Angler's Strength I", không rõ bậc thì bỏ số) để so được với wiki; chưa có tên Anh thì ghi tiếng Việt.
 * Món mới ghi tiếng Việt; ảnh bị cắt mất chữ bậc thì bỏ số; ảnh cắt mất cả hiệu ứng thì "chưa rõ".
 */
export interface GameSlot { options: string[]; quality?: 'Rare' | 'Stellar' }
export interface GameDish { vi: string; loai: string; nl: GameSlot[]; hieuUng?: string }

export const KHAC_WIKI: Record<string, { nl?: GameSlot[]; hieuUng?: string }> = {
  'Baked Rice Pudding': { nl: [{ options: ['Rice'] }, { options: ['Milk'] }] },
  'Dreamy Strawberry Shortcake': { nl: [{ options: ['Egg'] }, { options: ['Milk'] }, { options: ['Wheat'] }, { options: ['Strawberry'], quality: 'Stellar' }] },
  'Mushroom, Fruit & Veggie Skewers': { nl: [{ options: ['Mushroom'] }, { options: ['Vegetable'] }, { options: ['Fruit'] }] },
  'Dreamy Miracle Garlic Lobster': { nl: [{ options: ['Lobster'], quality: 'Stellar' }, { options: ['Vegetable'] }, { options: ['Garlic'] }] },
  'Cream Cheese Garlic Bun': { hieuUng: 'Quick Tilling I' },
  'Floral Melon Tea': { nl: [{ options: ['Melon'] }, { options: ['Melon'] }, { options: ['Flower'], quality: 'Rare' }], hieuUng: 'Power Spread' },
  'Fruit-Crusted Baked Fish': { nl: [{ options: ['Fruit'] }, { options: ['Fish'], quality: 'Rare' }], hieuUng: "Angler's Strength I" },
  'Field & Orchard Salad': { nl: [{ options: ['Fruit'] }, { options: ['Cucumber'] }, { options: ['Carrot'] }] },
  "Granny's Veggie Fried Rice": { nl: [{ options: ['Carrot'] }, { options: ['Tomato'] }, { options: ['Cabbage'] }, { options: ['Grain'], quality: 'Rare' }], hieuUng: 'Quick Tilling II' },
  'Fruit Fiesta Donut': { hieuUng: 'Lan Tỏa Niềm Vui Bậc 2' },
  'Strawberry Shortcake': { hieuUng: 'Lan Tỏa Niềm Vui Bậc 1' },
  'Steamed Rice Cake': { hieuUng: 'Lan Tỏa Niềm Vui Bậc 1' },
  'Rainbow Fruit Rice Bowl': { hieuUng: 'Lan Tỏa Niềm Vui Bậc 2' },
};

/** Thứ tự như trong ảnh. */
export const MON_ANH_GAME: GameDish[] = [
  { vi: "Bánh Trái Cây Óng Ánh", loai: 'Tráng Miệng', nl: [{ options: ["Wheat"] }, { options: ["Fruit"], quality: 'Rare' }, { options: ["Milk"] }], hieuUng: "Chặt Phá Mạnh Tay" },
  { vi: "Sủi Cảo Tân Xuân", loai: 'Bí Quyết', nl: [{ options: ["Grain"] }, { options: ["Fish"] }] },
  { vi: "Bánh Trôi Tân Xuân", loai: 'Bí Quyết', nl: [{ options: ["Rice"] }, { options: ["Rice"] }] },
  { vi: "Bánh Đắc Ý Tân Xuân", loai: 'Tráng Miệng', nl: [{ options: ["Fruit"] }, { options: ["Rice"] }] },
  { vi: "Súp Cá Dư Dả", loai: 'Canh Súp', nl: [{ options: ["Fish"] }, { options: ["Rice"] }] },
  { vi: "Bánh Khoai Tây Xung Kích Mộng Ảo", loai: 'Tráng Miệng', nl: [{ options: ["Milk"] }, { options: ["Grain"] }, { options: ["Meat"] }, { options: ["Potato"], quality: 'Stellar' }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Bánh Tart Dứa Nhân Chảy Mộng Ảo", loai: 'Tráng Miệng', nl: [{ options: ["Egg"] }, { options: ["Wheat"] }, { options: ["Milk"] }, { options: ["Pineapple"], quality: 'Stellar' }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Bánh Lửa Nhân Chảy Mộng Ảo", loai: 'Tráng Miệng', nl: [{ options: ["Wheat"] }, { options: ["Milk"] }, { options: ["Egg"] }, { options: ["Dragon Fruit"], quality: 'Stellar' }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Hamburger Ngàn Lớp Lúa Mạch Mộng Ảo", loai: 'Món Đãi Khách', nl: [{ options: ["Cabbage"] }, { options: ["Egg"] }, { options: ["Meat"] }, { options: ["Wheat"], quality: 'Stellar' }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Hải Sản Thập Cẩm Tỏi Băm Mộng Ảo", loai: 'Xiên Nướng', nl: [{ options: ["Lobster"] }, { options: ["Seafood"] }, { options: ["Crab"] }, { options: ["Garlic"], quality: 'Stellar' }], hieuUng: "Bước Chân Nhẹ Nhàng" },
  { vi: "Sữa Chua Thủy Triều", loai: 'Đồ Uống', nl: [{ options: ["Fruit"], quality: 'Rare' }, { options: ["Shellfish"] }], hieuUng: "chưa rõ" },
  { vi: "Bánh Mousse Dâu Tươi", loai: 'Tráng Miệng', nl: [{ options: ["Strawberry"] }, { options: ["Wheat"], quality: 'Rare' }, { options: ["Milk"] }, { options: ["Fruit"] }] },
  { vi: "Bánh Dứa Nắng Mai", loai: 'Tráng Miệng', nl: [{ options: ["Pineapple"] }, { options: ["Wheat"], quality: 'Rare' }, { options: ["Milk"] }, { options: ["Fruit"] }] },
  { vi: "Bánh Lúa Mạch Nguyên Vị", loai: 'Tráng Miệng', nl: [{ options: ["Wheat"] }, { options: ["Wheat"], quality: 'Rare' }, { options: ["Milk"] }, { options: ["Fruit"] }] },
  { vi: "Bánh Quy Gừng", loai: 'Tráng Miệng', nl: [{ options: ["Egg"] }, { options: ["Milk"] }, { options: ["Wheat"] }] },
  { vi: "Bánh Kem Khoảnh Khắc Kỷ Niệm", loai: 'Tráng Miệng', nl: [{ options: ["Fruit"] }, { options: ["Grain"] }] },
  { vi: "Trà Bí Ẩn", loai: 'Món Ăn Bí Ẩn', nl: [] },
  { vi: "Cơm Hầm Dứa", loai: 'Món Đơn Giản', nl: [{ options: ["Pineapple"], quality: 'Rare' }, { options: ["Grain"] }], hieuUng: "Xới Đất Nhanh Bậc 1" },
  { vi: "Chả Thịt Hấp Trứng", loai: 'Canh Súp', nl: [{ options: ["Meat"] }, { options: ["Egg"] }] },
  { vi: "Núi Khoai Tây Nghiền Rau Củ", loai: 'Món Đơn Giản', nl: [{ options: ["Potato"], quality: 'Rare' }, { options: ["Vegetable"] }] },
  { vi: "Salad Tự Nhiên", loai: 'Món Đơn Giản', nl: [{ options: ["Fruit", "Flower"] }, { options: ["Mushroom"] }] },
  { vi: "Hải Sản Laksa Trái Cây", loai: 'Món Xào', nl: [{ options: ["Fruit"] }, { options: ["Seafood"] }] },
  { vi: "Sữa Niêu Trái Cây", loai: 'Đồ Uống', nl: [{ options: ["Milk"] }, { options: ["Fruit", "Flower"] }] },
  { vi: "Dứa Cà Rốt Hòa Quyện", loai: 'Đồ Uống', nl: [{ options: ["Pineapple"] }, { options: ["Carrot"] }] },
  { vi: "Bánh Khoai Tây Nướng Cà Chua", loai: 'Đồ Chiên', nl: [{ options: ["Potato"] }, { options: ["Tomato"] }] },
  { vi: "Salad Kim Ngọc Dinh Dưỡng", loai: 'Món Chủ Đạo', nl: [{ options: ["Tomato"] }, { options: ["Cucumber"], quality: 'Rare' }, { options: ["Cabbage"] }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Tô Trộn Quả Mọng", loai: 'Tráng Miệng', nl: [{ options: ["Dragon Fruit"] }, { options: ["Blueberry"] }, { options: ["Milk"] }], hieuUng: "Lan Tỏa Niềm Vui Bậc 1" },
  { vi: "Súp Sò Ốc Shaka", loai: 'Canh Súp', nl: [{ options: ["Pepper"] }, { options: ["Vegetable"] }, { options: ["Shellfish"], quality: 'Rare' }], hieuUng: "Xới Đất Nhanh Bậc 1" },
  { vi: "Bánh Cuộn Cay Sốt Salsa", loai: 'Món Chủ Đạo', nl: [{ options: ["Pepper"], quality: 'Rare' }, { options: ["Meat"] }, { options: ["Grain"] }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Nồi Canh Ấm Bắp Cải Vô Hạn", loai: 'Canh Súp', nl: [{ options: ["Cabbage"], quality: 'Rare' }, { options: ["Meat"] }, { options: ["Garlic"] }], hieuUng: "chưa rõ" },
  { vi: "Một Ly Quả Hexia", loai: 'Đồ Uống', nl: [{ options: ["Apple"] }, { options: ["Plum"] }, { options: ["Melon"] }] },
  { vi: "Thanh Long Xoài Kem Phô Mai", loai: 'Đồ Uống', nl: [{ options: ["Dragon Fruit"], quality: 'Rare' }, { options: ["Mango"] }, { options: ["Milk"] }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Sữa Hoa Dâu", loai: 'Đồ Uống', nl: [{ options: ["Strawberry"], quality: 'Rare' }, { options: ["Flower"] }, { options: ["Milk"] }], hieuUng: "Lan Tỏa Niềm Vui Bậc 1" },
  { vi: "Bỏng Ngô Vị Trái Cây", loai: 'Tráng Miệng', nl: [{ options: ["Corn"] }, { options: ["Red Fruit"] }, { options: ["Yellow Fruit"] }] },
  { vi: "Bánh Xốp Việt Quất Sữa Béo", loai: 'Tráng Miệng', nl: [{ options: ["Blueberry"], quality: 'Rare' }, { options: ["Wheat"] }, { options: ["Milk"] }], hieuUng: "Xới Đất Nhanh Bậc 1" },
  { vi: "Cà Tím Kẹp Chiên Giòn", loai: 'Đồ Chiên', nl: [{ options: ["Eggplant"] }, { options: ["Meat"] }, { options: ["Grain"] }] },
  { vi: "Yến Tiệc Rừng Rậm Nhum Biển Mộng Ảo", loai: 'Món Đãi Khách', nl: [{ options: ["Vegetable"] }, { options: ["Fruit"] }, { options: ["Potato"] }, { options: ["Sea Urchin (Type)"], quality: 'Stellar' }], hieuUng: "Bước Chân Nhẹ Nhàng" },
  { vi: "Súp Cà Rốt Mộng Ảo", loai: 'Canh Súp', nl: [{ options: ["Potato"] }, { options: ["Tomato"] }, { options: ["Meat"] }, { options: ["Carrot"], quality: 'Stellar' }], hieuUng: "Xới Đất Nhanh Bậc 3" },
  { vi: "Tiệc Thịt Viên Cà Tím Mộng Ảo", loai: 'Đồ Chiên', nl: [{ options: ["Meat"] }, { options: ["Mushroom"] }, { options: ["Bamboo Shoot"] }, { options: ["Eggplant"], quality: 'Stellar' }], hieuUng: "Chặt Phá Mạnh Tay" },
  { vi: "Chả Giò Bắp Cải Tiên Mộng Ảo", loai: 'Món Đãi Khách', nl: [{ options: ["Meat"] }, { options: ["Meat"] }, { options: ["Vegetable"] }, { options: ["Cabbage"], quality: 'Stellar' }], hieuUng: "Sức Mạnh Câu Cá Bậc 3" },
  { vi: "Cơm Xào Cay Tươi Mộng Ảo", loai: 'Món Đãi Khách', nl: [{ options: ["Seafood"] }, { options: ["Vegetable"] }, { options: ["Rice"] }, { options: ["Pepper"], quality: 'Stellar' }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Taco Mộng Ảo Phúc Đến Nhà", loai: 'Món Đãi Khách', nl: [{ options: ["Shrimp"] }, { options: ["Meat"] }, { options: ["Vegetable"] }, { options: ["Corn"], quality: 'Stellar' }], hieuUng: "Bước Chân Nhẹ Nhàng" },
  { vi: "Salad Thư Giãn Mộng Ảo", loai: 'Món Đãi Khách', nl: [{ options: ["Pepper"] }, { options: ["Shrimp"] }, { options: ["Egg"] }, { options: ["Cucumber"], quality: 'Stellar' }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Thố Thịt Cua Tỏi Ớt Mộng Ảo", loai: 'Món Hầm', nl: [{ options: ["Garlic"] }, { options: ["Pepper"] }, { options: ["Meat"] }, { options: ["Crab"], quality: 'Stellar' }], hieuUng: "Bước Chân Nhẹ Nhàng" },
  { vi: "Sinh Tố Chanh Dây Mộng Ảo", loai: 'Đồ Uống', nl: [{ options: ["Blueberry"] }, { options: ["Mango"] }, { options: ["Melon"] }, { options: ["Passion Fruit"], quality: 'Stellar' }], hieuUng: "Gieo Rắc Mạnh Mẽ" },
  { vi: "Nước Ép Dưa & Quả Mọng Mộng Ảo", loai: 'Đồ Uống', nl: [{ options: ["Strawberry"] }, { options: ["Blueberry"] }, { options: ["Apple"] }, { options: ["Melon"], quality: 'Stellar' }], hieuUng: "Xới Đất Nhanh Bậc 2" },
  { vi: "Tiệc Trái Cây Số 1", loai: 'Đồ Uống', nl: [{ options: ["Mango"] }, { options: ["Plum"] }, { options: ["Avocado"] }, { options: ["Apple"] }], hieuUng: "chưa rõ" },
  { vi: "Đĩa Tôm Nướng Trái Cây Mộng Ảo", loai: 'Xiên Nướng', nl: [{ options: ["Fruit"], quality: 'Stellar' }, { options: ["Shrimp"] }, { options: ["Shrimp"] }], hieuUng: "chưa rõ" },
];
