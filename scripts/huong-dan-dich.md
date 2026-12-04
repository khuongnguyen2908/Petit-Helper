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
- Tên món đồ, sinh vật, món ăn, bộ đồ / bộ nội thất (riêng tên món ăn + nguyên liệu nấu có lớp tên Việt riêng — xem mục cuối), tên hàng xóm (Yunguo, Glenn, Mobai, Tika, Rebella, Heyu, Elsasani, Mors…).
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

## Dịch trang wiki theo đoạn (vi-trang.json)
- Khoá là một đoạn trang; `⟦chữ⟧` là link, `⟦⟧` là ảnh. Bản dịch phải giữ **đủ và y hệt** mọi `⟦…⟧` (được đổi chỗ trong câu, không dịch chữ bên trong,
  không thêm / bớt). Thiếu một cái là cả đoạn hiện tiếng Anh.
- Gọi người chơi là "Planet Tender" (giữ tiếng Anh, không dịch "người chăm hành tinh").
- Tên thành tựu Footprint (Miracle Ashore, Housewarming…) giữ tiếng Anh (`""`); dòng yêu cầu của thành tựu và tiêu đề nhóm thì dịch.
- Để `""`: cấu hình máy (System Requirements), tên game ở ngôn ngữ khác, lịch sử phát hành / phát triển, mục Change History, đoạn chỉ có số / tên riêng.
- Chia file cho nhiều người / AI dịch song song: đưa cùng một bảng quyết định này cho tất cả, xong thì soát chéo các tên lặp giữa các phần.
- Trang hàng xóm / nhóm sinh vật (03/12/2026, người dùng chọn): giữ tiếng Anh (`""`) danh hiệu và tên mốc Bond (Living Legend, Kindred Spirits…),
  tên Bond Talent, Keepsake, nhà (Frostia's Faintglow House), Homi Decor, Planette; tên ở ngôn ngữ khác, diễn viên lồng tiếng, nhân vật cùng diễn viên ở game khác;
  mục Other Languages / Change History / References / Navigation (script chia việc tự để `""`). Phần mô tả / lời thoại / yêu cầu thì dịch.
- Lời thoại hàng xóm: giữ giọng như bản dịch lời giới thiệu (`about`) của chính nhân vật đó trong `public/dich/vi-dai.json`.
- Chữ ngắn đã có trong `vi-ngan.json` / `vi-dai.json` / `vi-trang.json` thì dùng đúng bản dịch đó.
- Mẫu đã chốt ở trang hàng xóm: dòng Journey "⟦⟧ Nhãn yêu cầu" → "⟦⟧ Nhãn: yêu cầu" (Meet → Gặp mặt, Chat → Trò chuyện, Gifts → Tặng quà,
  Neighbor Events → Sự kiện hàng xóm, Starsea Voyages → Starsea Voyage); "Reaction: X" → "Biểu cảm: X" (tên biểu cảm giữ tiếng Anh);
  tên con vật trong link: "⟦yak⟧ (bò Tây Tạng)"; "animal features" → "đặc điểm động vật"; character model tall / medium / short → mẫu nhân vật cao / cỡ vừa / thấp;
  "X Enthusiast" → "Mê X", "X Expert ★" → "Chuyên gia X ★"; vai trò Harpeno: Cảnh sát tuần tra Starsea (theo `vi-ngan.json`).

## Tên Việt món ăn và nguyên liệu nấu (public/dich/vi-ten.json)
- Ưu tiên: tên chính thức của wiki (`ten-vi.json`, script tự lấy) > mục `game` (người dùng xác nhận từ ảnh game) > mục `tam` (AI tạm dịch, web hiện *).
- Viết hoa chữ đầu mỗi từ như tên chính thức trong game: "Trà Trái Cây Thơm Phức", "Canh Nấm", "Trà Hoa & Quả An Nhiên". Fruit = "Trái Cây", Apple = "Táo".
- Tiền tố nguyên liệu: Plump X = "X Mẩy" (ngũ cốc, hạt) / "X Mập" (rau, quả); Strange X = "X Kỳ Lạ". Nhóm "Meat (Type)" = "Thịt".
- Món: Homestyle = "Nhà Làm", Rare = "Quý Hiếm", Dreamy = "Mộng Mơ", Blend = "Sinh Tố", "… Miracle Feast" = "… Đại Tiệc Kỳ Diệu".
  Tên riêng giữ nguyên (Dreamcrown).
- Thêm tên tạm mới: món / nguyên liệu mới trên wiki chưa có tên → web hiện tên Anh; thêm vào mục `tam` theo các quy tắc trên.
