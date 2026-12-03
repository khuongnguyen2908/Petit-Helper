# Hướng dẫn dịch dữ liệu Petit Planet sang tiếng Việt (Petit Helper)

Petit Helper là web tra cứu tiếng Việt cho game Petit Planet (game nuôi hành tinh, trang trí, câu cá, bắt côn trùng, nấu ăn,
kết bạn với hàng xóm là thú nhân). Người đọc là game thủ Việt, nhiều người để game tiếng Anh. Dữ liệu gốc từ wiki tiếng Anh.

## Định dạng
- File vào: JSON `{ "câu tiếng Anh": "tên trường nơi câu xuất hiện" }` — tên trường chỉ để biết ngữ cảnh.
- File ra: JSON `{ "câu tiếng Anh": "bản dịch tiếng Việt" }`, **giữ nguyên từng khoá tiếng Anh y hệt** (kể cả dấu câu, khoảng trắng,
  dấu nháy cong/thẳng). Đủ mọi khoá của file vào, không thêm khoá lạ. Ghi UTF-8, JSON hợp lệ (cẩn thận dấu `"` trong câu: dùng “ ” cho tiếng Việt).
- Muốn giữ nguyên tiếng Anh (tên riêng hoàn toàn) thì để giá trị là chuỗi rỗng `""`.

## Văn phong
- Tiếng Việt tự nhiên, ngắn gọn, giọng nhẹ nhàng dễ thương hợp game cozy. Không dịch word-by-word.
- Câu mô tả món (description) thường là lời kể dí dỏm — giữ cái duyên, câu đùa, chơi chữ (nếu không dịch được thì diễn ý).
- Lời hàng xóm (about) là câu nói của nhân vật — dịch như lời thoại, xưng "mình / tớ / ta / tôi" theo giọng nhân vật nếu đoán được, mặc định "mình".
- Không thêm thông tin ngoài câu gốc.

## Giữ nguyên tiếng Anh (tên riêng trong game)
- Tên món đồ, sinh vật, món ăn, bộ đồ / bộ nội thất, tên hàng xóm (Yunguo, Glenn, Mobai, Tika, Rebella, Heyu, Elsasani, Mors…).
- Tên nơi chốn / thiên hà / vùng: Hexia, Taffeh, Norva (tính từ Hexian, Taffean, Norvan giữ nguyên), Islet / Islets, Zone T31, Starsea, Station, Bazaar / Galactic Bazaar.
- Tên cửa hàng, tính năng, tiền tệ, vật phẩm đặc biệt: Glenn's Goods, Loomix Mart, Loomix Homes, Prize Kiosk, Curio Emporium, Giftarium, Omni-Gallery,
  Memo Task, Starsea Voyage, Starsea Call, Inspo Card, Keepsakes, Season Pass, Travel Pass, Folio, Luca, Luca Arbor, Lucasprout, Starberry, Sea Whistle,
  Footprint, Loomi, Bond / Bond Lv., Homi Decor, Drifting Star, Wandering Star, Archiboos, Dreamcrown.
- Tên mùa / sự kiện: Season of Snowfall.
- Khi câu tiếng Việt cần nhắc các tên này thì để nguyên trong câu, ví dụ: "Rebella's Keepsakes - Stage 3 (Season Pass)" → "Keepsakes của Rebella - Giai đoạn 3 (Season Pass)".

## Bảng từ dịch thống nhất (dùng đúng các từ này)
- Màu: Pink Hồng, Silver Bạc, Yellow Vàng, Brown Nâu, White Trắng, Blue Xanh dương, Purple Tím, Gray Xám, Black Đen, Green Xanh lá, Teal Xanh ngọc,
  Orange Cam, Red Đỏ, Multicolor Nhiều màu, Dyeable Nhuộm được.
- Chất liệu: Metal Kim loại, Wood Gỗ, Ceramic Gốm sứ, Paper Giấy, Fabric Vải, Glass Thủy tinh, Plastic Nhựa, Natural Fiber Sợi tự nhiên, Plush Vải bông,
  Rubber Cao su, Leather Da, Denim Vải jean, Silk Lụa, Rattan Mây.
- Phong cách: Youthful Trẻ trung, Romantic Lãng mạn, Playful Tinh nghịch, Sporty Thể thao, Cool Cá tính, Professional Chuyên nghiệp, Classic Cổ điển,
  Fancy Sang trọng, Artistic Nghệ thuật.
- Thời gian: All Day Cả ngày, Daytime Ban ngày, Nighttime Ban đêm. Thời tiết: Any Weather / All Weather Mọi thời tiết, Rainy Mưa, Snowy Tuyết, Sunny Nắng.
- Sinh vật: Freshwater Fish Cá nước ngọt, Saltwater Fish Cá nước mặn, Butterfly Bướm, Beetle Bọ cánh cứng, Dragonfly Chuồn chuồn, Moth Bướm đêm,
  Shrimp Tôm, Crab Cua, Crayfish Tôm càng, Snail Ốc sên, Mollusk Thân mềm, Shellfish Sò ốc, Starfish Sao biển, Woodlouse Bọ đất,
  Aquatic Creatures Sinh vật dưới nước, Land Creatures Sinh vật trên cạn, Shore-Dweller(s) Sinh vật bờ biển.
- Nơi sống: Mountain Lake Hồ trên núi, Lowland Lake Hồ đồng bằng, River Sông, Coastal Waters Vùng biển ven bờ, Intertidal Zone Vùng triều,
  Grassland Đồng cỏ, Aerial Trên không, Near Crops Gần cây trồng, Near Flowers Gần hoa, Near Shrubs Gần bụi cây, Near Cliffs Gần vách đá,
  Tree Trunk Thân cây, Waterfall Downstream Hạ lưu thác nước, Ore Quặng.
- Món ăn: Drink Đồ uống, Dessert Tráng miệng, Soup Súp, Fried Food Đồ chiên, Stir-Fry Món xào, Grilled Dish Món nướng, Stew Món hầm, Main Dish Món chính,
  Meat / Meat Dish Món thịt, Veggie Món rau, Mixed Hỗn hợp, Miracle Feast Đại tiệc kỳ diệu; Cooking Pot Nồi nấu, Oven Lò nướng, Blender Máy xay;
  Everyday Dishes Món thường ngày, Signature Dish(es) Món đặc trưng, Secret Dishes Món bí truyền, Banquet Dishes Món yến tiệc.
- Nguồn có: Crafting Chế tạo, Farming Trồng trọt, Fishing Câu cá, Default Có sẵn, Story Cốt truyện, Memo Task Reward Thưởng Memo Task,
  Neighbor Gift Quà hàng xóm, Neighbor Special Activities Hoạt động đặc biệt của hàng xóm, Visitor's Gift Quà của khách, Stage N Giai đoạn N.
- Khác: Furniture Set Bộ nội thất, Dress Up Set Bộ trang phục, Creature Set Bộ sinh vật, Outfit Trang phục, Hair & Makeup Tóc & trang điểm,
  Accessories Phụ kiện, Tops Áo, Bottoms Quần / váy, Footwear Giày dép, Seeds Hạt giống, Crop Cây trồng, Materials Nguyên liệu, Currency Tiền tệ,
  Fertilizer Phân bón, Building Blueprint Bản vẽ công trình, Miscellaneous Khác, Others / Other Khác, He/Him Nam (He/Him), She/Her Nữ (She/Her).
