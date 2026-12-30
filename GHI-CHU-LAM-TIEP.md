# Ghi chú làm tiếp (cập nhật 30/12/2026)

## Mở dự án ở máy mới
- Cài Node.js 22+ và git. `git clone https://github.com/khuongnguyen2908/Petit-Helper.git`, rồi `npm install`, `npm run dev`.
- Repo public, nhánh `main`. Web: https://khuongnguyen2908.github.io/Petit-Helper/
- Máy người dùng tự commit dữ liệu (mỗi ngày) + code game (mỗi giờ) → luôn `git pull` trước khi sửa.
- Kho quy trình phải có ở `D:\Game\Claude Project\_Kho quy trinh` (clone https://github.com/khuongnguyen2908/Quy-Tr-nh-Claude).

## Đang ở đâu
- Xong (03/12/2026): cài quy trình; script lấy dữ liệu `scripts/lay-du-lieu.mjs`; web Vite + React + TS đủ các mục
  (Trang chủ có đếm ngược + sinh nhật hàng xóm, Sinh vật, Nội thất, Quần áo, Món ăn, Vật phẩm, Bộ sưu tập, Hàng xóm, Hướng dẫn, Tìm kiếm);
  nút "Đã có" lưu localStorage; workflow `.github/workflows/cap-nhat.yml` (6:00 sáng VN mỗi ngày); README có phần hướng dẫn dùng.
  Đã lên GitHub Pages (03/12/2026), build + deploy xanh, web thật mở được.
- Xong đợt rà soát (03/12/2026): script lấy thêm món có trang riêng mà bảng wiki chưa có (Quần áo 697, Nội thất 1055,
  Vật phẩm 398, Bộ sưu tập 110); giải mã đủ ký tự `&mdash;` `&shy;`…, bỏ "citation needed"; tự lấy trang mà Trang chủ wiki trỏ tới;
  bỏ trang tổng Furniture, Dish (nặng, trùng mục web — liên kết tới chúng chuyển sang mục Nội thất / Món ăn).
  Web: bộ lọc nằm trên đường dẫn (Back giữ lọc, gửi link được); giá trị trong chi tiết (bộ, màu, nguồn…) bấm ra danh sách lọc sẵn;
  × đóng như Back; bảng hướng dẫn không chặt chữ; đếm ngược ẩn sau 7 ngày.
- Sửa ảnh không hiện (03/12/2026): máy chủ ảnh wiki chỉ có sẵn vài cỡ thu nhỏ → web thử lần lượt nhiều cỡ rồi ảnh gốc
  (`imageCandidates`); script đổi tên ảnh đã chuyển hướng, bỏ ảnh wiki chưa có. Thử 150 ảnh mẫu bằng fetch UA Chrome: 150/150 tải được.
- Mục Mẹo (`#/meo`) + Hỏi đáp (`#/hoi-dap`) (03/12/2026, đã gộp vào `main` và lên web): nội dung viết tay ở `src/noi-dung/meo.ts`, `hoi-dap.ts`
  (cú pháp `[[Tên]]`, `**đậm**`, xuống dòng = đoạn mới — `src/components/RichText.tsx`). 16 mẹo AI soạn từ wiki, người dùng đã duyệt; bảng "Tiền và vé quay so với game HoYoverse khác" (từ ảnh EnjoyGM người dùng gửi —
  người dùng chọn đăng cả ảnh, biết là có logo EnjoyGM, ở `public/anh/tien-te-hoyoverse.webp`; dùng tên wiki **Starberry** thay "Starryberry" trong ảnh; Planet Nurturing Pass, Travel Pass chưa đối chiếu wiki — kiểm khi mạng tới wiki mở).
  Nhóm "24 sai lầm người mới nên tránh" (03/12/2026): tóm từ video YouTube HydraTV (đọc phụ đề trong trang, không tải video);
  nhóm có `nguon` / `tenNguon` → dòng "Nguồn:" có link. Mục ghi "theo video" chưa đối chiếu wiki; chưa rõ tên tiếng Anh: góc phố, không gian sống,
  đơn giao đồ ăn, cây trồng dị thường / tươi tốt, máy đổi quần áo ở shop Glenn — sửa lại khi biết tên trong game.
  Thêm 03/12/2026 từ 2 video HydraTV (sMqrmKDYEMI: cài đặt + 6 mẹo F2P; Ke7Z_sjczeo: Hexia hay Taffeh), bỏ phần trùng:
  nhóm Mẹo "Mẹo ngày ra mắt" (3 mẹo) + Hỏi đáp "Cài game xong nên chỉnh gì?", "Quà đăng ký trước nhận ở đâu?",
  "Nên chọn thiên hà Hexia hay Taffeh?" (bảng; hoa đối chiếu wiki, còn lại theo video). Chưa đối chiếu wiki: vé quay quà đăng nhập / cấp 30,
  tên tiếng Anh quà đăng ký trước, "đấu bọ" của Isaki.
  Thêm 03/12/2026 từ ảnh thông báo sự kiện người dùng gửi: 10 Curio Sea Whistle khi ra mắt (hộp thư, hạn vào game trước 22:59 05/01/2027 giờ VN)
  trong mẹo "Nhận vé quay miễn phí" + câu "Quà đăng ký trước…"; câu mới "Mấy giờ vào chơi được?" (server mở 17:00 04/12 giờ VN theo thông báo,
  đếm ngược wiki ghi 08:00 — chưa rõ cái nào là giờ vào chơi; sau ngày ra mắt nên sửa / bỏ câu này).
  Nhóm Mẹo "Trồng, lai và nhuộm hoa" (03/12/2026, 7 mẹo, chưa commit): tóm từ 12 ảnh mẹo người dùng gửi (bài của txhgaming, có dòng quảng cáo
  nạp game, tên hoa dịch máy) → người dùng chọn **vẽ lại bằng icon wiki**, không đăng ảnh, không link; lấy ảnh 1–6, 8, 9 (bỏ 7: tên hoa sai; 10–12: quảng cáo công cụ).
  Hòa Hạ = Hexia, Tháp Pháp = Taffeh. Hình vẽ ở `src/components/HoaLai.tsx` (trường `nhomHoa`, `loaiHoa`, `luoi`, `mau` của mẹo).
  18 công thức lai đã khớp wiki (trang từng hoa lai có `{{Recipe … type = Flower Breeding}}`); vùng núi = Luca Arbor cấp 13 (wiki).
  Theo người chơi, chưa đối chiếu wiki: chất lượng hoa 4 mức, nhuộm 30 bông / hệ màu, 60 mã màu (đo điểm ảnh từ ảnh 8, ảnh vẽ tay),
  bọt ma thuật của Ni Ni ở Phố Sao (chưa rõ tên tiếng Anh). Mẹo công thức Hexia / Taffeh giữ hình, có link sang trang Lai hoa.
- Trang Lai hoa `#/lai-hoa` (03/12/2026, menu Thêm + ô Trang chủ, `src/pages/FlowerBreeding.tsx`, `src/lib/lai-hoa.ts`):
  script bước 3e đọc trang các hoa "Hybrid Flower" (1 lượt gọi wiki) → `public/data/lai-hoa.json` [hoa ra, A, B]; lúc ghi 48/48 công thức, 13 loài
  (Hexia 3, Taffeh 4 gồm Canna, đảo Islet 6). Loài = hoa nối nhau qua công thức, gộp nhánh cùng tên; vùng = nguồn wiki của màu gốc.
  Tên bố mẹ wiki gõ sai ("Fuschia Moss Rose") → script đổi sang tên gần giống, in dòng báo. Nhãn "Vùng núi" = danh sách tay `MOUNTAIN_FLOWERS` (theo người chơi).
  Bảng chi tiết hoa (Vật phẩm) có "Lai từ" / "Dùng để lai ra".
- Hình xếp ô (07/12/2026, `Layouts` trong `HoaLai.tsx`, trường `xepO` của mẹo): "3 kiểu xếp hoa để lai" (ô chữ A / B, theo người chơi — từ ảnh tiếng Thái
  người dùng gửi, vẽ lại) = hằng `XEP_HOA` trong meo.ts, dùng cả ở ô gập "Cách xếp hoa để lai" đầu trang Lai hoa. Nhóm Mẹo cuối
  "Trồng rau quả: tươi tốt, kì dị, Dreamcrown" theo trang wiki **Crops**, ví dụ dùng Corn vì 4 dạng nhìn khác nhau rõ nhất (cà rốt kì dị / Dreamcrown gần giống nhau)
  (Plump = cùng loại sát nhau, Strange = khác loại, Dreamcrown = 2×3,
  kỹ năng trồng trọt cấp 6). Mẹo cũ "Thu hoạch hết cây kì dị…" đã sửa cấp 12 (video) → cấp 6 (wiki).
  Trang Mẹo: mỗi mẹo thu gọn (bấm mở), nút Mở hết / Thu hết, ô lọc `?q=` trên đường dẫn (không dấu cũng khớp), số mẹo giữ số gốc (`data-n`).
  Hỏi đáp (03/12/2026): nhóm "Hướng dẫn cho người mới" của Mẹo chuyển sang thành 5 câu (Bắt đầu chơi, Dùng Petit Helper);
  câu hỏi có thể kèm `table`, `after`, `anh` (bảng / ảnh dùng chung `RichTable`, `RichImage`). Câu mới: viết lại bằng lời mình, ghi `nguon` nếu có link.
- Trang Thông tin `#/thong-tin` (03/12/2026): người làm web Khương Nguyễn (Flynt), avatar `public/anh/avatar-flynt.webp`
  (cắt từ ảnh người dùng gửi, ảnh đủ `flynt.webp`), Facebook, giới thiệu web phi thương mại + nguồn dữ liệu. Chữ viết ngay trong `src/pages/About.tsx`.
  Chân trang có link "Thông tin về web" (dòng ghi nguồn giữ nguyên).
- Dịch dữ liệu wiki sang tiếng Việt (03/12/2026): từ điển `public/dich/vi-ngan.json` (545 chữ ngắn: nơi sống, màu, kiểu, nguồn có…)
  và `vi-dai.json` (1.639 câu mô tả / lời hàng xóm), AI dịch theo `scripts/huong-dan-dich.md`. Tên riêng giữ tiếng Anh (khoá để `""`).
  Nút VI / EN cạnh tên web (`src/lib/lang.tsx`, lưu localStorage) — chỉ đổi chữ wiki; giao diện, Mẹo, Hỏi đáp luôn tiếng Việt.
  Bộ lọc vẫn dùng chữ gốc trên đường dẫn (`?material=Metal`), chỉ chữ hiện ra được dịch. Trường được dịch: `FIELDS` trong `scripts/chu-can-dich.mjs`.
  Chữ mới từ wiki chưa dịch thì web hiện tiếng Anh; script lấy dữ liệu in "Chưa dịch: N…" → chạy `npm run chua-dich`, dịch file `dich-tam/chua-dich.json`, gộp vào từ điển.
  Còn lệch nhẹ: tên hoa trong câu mô tả có câu giữ tiếng Anh, có câu dịch (cúc, hướng dương).
- Dịch trang wiki (03/12/2026): 11 trang Hướng dẫn + 17 trang hàng xóm + 27 trang nhóm sinh vật dịch theo đoạn, từ điển `public/dich/vi-trang.json`
  (1.449 đoạn: 875 dịch, 574 giữ tiếng Anh). Loại trang được dịch: `PAGE_KINDS` trong `scripts/chu-can-dich.mjs`; trang hàng xóm web ẩn khung thông tin wiki
  (`HIDE_INFOBOX_KINDS`) nên đoạn trong khung đó không cần dịch.
  Một đoạn = một khối lá (p, li, td, th, h2–h6, dt, dd, caption, div không chứa khối khác); khoá = chữ đã gộp khoảng trắng,
  link viết `⟦chữ link⟧`, ảnh viết `⟦⟧`; bản dịch phải giữ đủ các `⟦…⟧` — web đặt lại link / ảnh gốc vào đúng chỗ (`src/lib/dich-trang.ts`).
  Ô khớp lệch (thiếu / thừa `⟦…⟧`) thì đoạn đó hiện tiếng Anh, không vỡ trang. Từ điển chỉ tải khi ở chế độ VI (`usePageDict` trong `lang.tsx`).
  Cách tách ở Node (`scripts/doan-trang.mjs`, chép bước dọn HTML của `WikiHtml.tsx`) phải ra y hệt web (`pageSegments` trong `WikiHtml.tsx`):
  sửa bước dọn HTML ở một bên thì sửa cả bên kia, rồi so hai bên (đã khớp 1.097 đoạn trang Hướng dẫn + 4.357 đoạn trang hàng xóm / nhóm).
  Cách so: ghi `segmentsOf()` ra file tạm trong `public/`, mở web dev, `import('/src/components/WikiHtml.tsx')` rồi so với `pageSegments()`; xong xoá file tạm.
  `sectionedSegments()` (cùng file) trả thêm tên mục h2 / h3 của từng đoạn — dùng khi chia việc dịch (vd để `""` cả mục Change History).
  Giữ tiếng Anh theo lựa chọn người dùng: cấu hình máy, tên game / nhân vật ở ngôn ngữ khác, diễn viên lồng tiếng, Change History, References, Navigation;
  tên Footprint, danh hiệu / mốc Bond, Bond Talent, Keepsake, nhà, Planette. Quy tắc đủ: mục cuối `scripts/huong-dan-dich.md`.
- Link sang trang nhóm sinh vật (03/12/2026): chi tiết sinh vật có "· bảng đầy đủ" cạnh "Thuộc bộ" (tên bộ vẫn mở chi tiết bộ sưu tập như cũ);
  chi tiết bộ sinh vật có dòng "Xem bảng đầy đủ … ở trang nhóm …" dưới "Gồm N món". Cả hai trỏ `#/huong-dan/<tên bộ>`, chỉ hiện khi
  `pages/index.json` có trang `kind: group` trùng tên (hiện 27 / 27 bộ sinh vật) — `useGroupPage` trong `src/pages/Detail.tsx`.
- Banner (03/12/2026): script lấy các trang dùng `Template:Starsea Call Infobox` → `public/data/banners.json`
  (giờ bắt đầu / kết thúc kèm múi giờ, món + tỉ lệ từng món, luật, cửa hàng đổi, banner chạy cùng). Chủ đề đồ mặc / nội thất đoán từ tên món.
  Web: mục `#/banner` (Đang chạy / Sắp tới / Đã kết thúc), chi tiết `#/banner/<tên trang>` (đếm ngược, giờ VN, món bấm sang trang món,
  bảng tỉ lệ theo độ hiếm + đổi đồ trùng + Starsea's Grace, cửa hàng đổi); Trang chủ có ô "Banner đang chạy và sắp tới" + ô mục Banner.
  Thông tin chung (giá mỗi lượt, tỉ lệ theo độ hiếm) viết tay ở `src/noi-dung/banner.ts` theo trang wiki "Starsea Call" — số liệu bản Final Beta Test,
  wiki sửa thì sửa theo. Quote / luật banner dịch qua từ điển `vi-dai.json` (`banners` trong `FIELDS`).
- Sự kiện (16/12/2026, người dùng chọn "tự động" + "banner luôn ở Trang chủ, nhiều sự kiện thì trượt"): script bước 3c lấy mọi trang dùng
  `Template:Event Infobox` → `public/data/events.json` (tên, ảnh 16:9, loại In-Game / Web, giờ kèm múi giờ; `time_end = none` → null = không giới hạn);
  nội dung trang tải như trang hướng dẫn (`kind: 'event'`, mở ở `#/su-kien/<tên trang>`, quay lại "← Trang chủ"). Banner `src/components/EventSlider.tsx`
  đầu Trang chủ: sự kiện đang chạy, có ngày kết thúc + mới bắt đầu gần nhất lên đầu, không giới hạn xếp sau; không có cái nào chạy thì hiện "Sự kiện sắp tới";
  hết giờ tự rơi khỏi banner (theo giờ máy người xem, không cần sửa code). Tự trượt 7 giây, dừng khi rê chuột / chạm, nút ‹ ›, chấm, vuốt.
  Không có mục Sự kiện trên menu (người dùng chọn bỏ). Nội dung chi tiết tiếng Anh; chữ "2 hours ago / In 1 week" trong khung wiki là lúc lấy trang, không tự đổi.
  Ảnh banner lớn: máy chủ ảnh chỉ có bản 800px (Floradise ~600KB) → `imageCandidates` thử 800px khi cỡ ≥ 600.
  Lúc ghi: Floradise (bắt đầu 08:00 04/12/2026 giờ VN) sắp tới; Galactic / Astral Dreamseeker 04/12 chưa có trang wiki riêng.
  Sửa 03/12/2026: banner trang wiki có `{{Beta|Final Beta Test}}` → script ghi `beta`, web xếp vào nhóm "Bản thử nghiệm" (3 banner tháng 9–10/2026).
  Banner wiki chỉ nhắc ở ô `alongside` mà chưa có trang → web hiện ô chờ "Chạy cùng Floradise · giờ chưa rõ" (`withPlaceholders`, không đoán giờ).
  Nguồn giờ chính xác khác: bài X của @PetitPlanetGame (đọc được qua api.fxtwitter.com, không tự động được).
- Menu (03/12/2026): icon cùng ô 22px; Hướng dẫn / Mẹo / Hỏi đáp / Đồng bộ / Thông tin gom vào nút "Thêm ▾" (`NAV_MORE` trong `Layout.tsx`),
  điện thoại hiện thẳng trong ☰. Icon Hỏi đáp đổi sang `Trixie Icon.png` (Loomi Icon không có trên wiki).
- Đồng bộ "Đã có" bằng mã (03/12/2026): trang `#/dong-bo` (`src/pages/Sync.tsx`, `src/lib/dong-bo.ts`), không tài khoản — mã 12 ký tự.
  Máy chủ `may-chu-dong-bo/` (Cloudflare Worker + D1, tài khoản Cloudflare của người dùng, đăng nhập wrangler trên máy này),
  địa chỉ https://petit-helper-dong-bo.khuongnguyen2908.workers.dev. Gộp: máy chủ giữ bản mới nhất; hai bên cùng sửa thì gộp hợp.
  Đã thử: 17 phép kiểm API (trên máy + bản thật), luồng tạo mã / bấm Đã có / tải lại / ngừng / máy thứ hai nhập mã / mất mạng rồi có lại.
  Dữ liệu thử trên D1 đã xoá (bảng rỗng lúc ghi).
- Góp ý công khai (03/12/2026): trang `#/gop-y` (`src/pages/Feedback.tsx`, `src/lib/gop-y.ts`), menu Thêm + chân trang; nút "Báo dữ liệu sai"
  ở bảng chi tiết món (`Detail.tsx`) mở trang với loại + món điền sẵn. Ai cũng đọc; gửi cần tên (≤30), nội dung ≤2000, 5 lần/giờ/IP, 300/ngày.
  Máy chủ: cùng worker, file `may-chu-dong-bo/src/gop-y.js`, bảng `gop_y` (đã tạo trên D1 thật, đã đăng worker, đã xoá góp ý thử).
  Quản lý (ẩn / trả lời): link "Quản lý" cuối trang, mật khẩu = secret `ADMIN_KEY` — người dùng đã đặt 03/12/2026
  (đổi: `npx wrangler secret put ADMIN_KEY --name petit-helper-dong-bo`, người dùng tự gõ). AI không biết mật khẩu: phần ẩn / trả lời
  trên máy chủ thật do người dùng thử (máy chủ đã từ chối mật khẩu sai).
  Chạy thử ở máy: `may-chu-dong-bo/.dev.vars` (không commit) giữ mật khẩu thử `ADMIN_KEY=...`.
- Gardevoir góc phải dưới (03/12/2026): GIF người dùng gửi, đã tách nền trắng bên ngoài (giữ váy trắng) →
  WebP động lặp mãi `public/anh/gardevoir.webp` (78KB). Người dùng biết là nhân vật Pokémon (bản quyền Nintendo / Game Freak / TPC), vẫn chọn đăng.
  `Layout.tsx` (`useMascot`): cao 140px, điện thoại 90px, không chặn bấm (pointer-events none), nút × ẩn → lưu localStorage
  `petit-helper-an-gardevoir`; chân trang có nút "Hiện lại Gardevoir ở góc màn hình".
- Ô đang tải / lỗi / trống (03/12/2026): `StateBox` trong `src/components/ui.tsx` (Loading, ErrorBox dùng nó) — ảnh Gardevoir bong bóng "…"
  người dùng gửi, 96px. `public/anh/gardevoir-cho.webp` (192px), `gardevoir-cho-trong.webp` (đã xoá 3 chấm; lúc đang tải 3 chấm vẽ bằng CSS
  `.state-pic i`, nhún lệch nhịp). Ô mới thì dùng `<StateBox kind=…>`, không viết `<div className="state">`.
  Món thiếu ảnh (wiki không có / tải lỗi hết cỡ): `<Img missing="gardevoir">` hiện `gardevoir-cho.webp` (đứng yên, title "Wiki chưa có ảnh") —
  chỉ dùng ở ô món (Collection), bảng chi tiết (Detail), danh sách Tìm kiếm (người dùng chọn); chỗ khác vẫn ô chữ cái.
  Gửi góp ý xong: GIF "even faster" (Tenor, tải về với sự đồng ý, WebP động 200×198, 34KB) `public/anh/gardevoir-even-faster.webp`,
  hiện dưới nút Gửi tới khi gõ góp ý mới.
- Ảnh thiếu (03/12/2026): 77 món không ảnh. 28 là món wiki đã đổi tên (bảng Bucket còn dòng tên cũ, trang cũ chuyển hướng)
  → script bước 3c bỏ dòng tên cũ khi tên mới đã có, ghi `public/data/doi-ten.json` (giữ dồn qua các lần chạy); web: link tên cũ mở món tên mới
  (`Collection.tsx`, `links.ts`), "Đã có" tên cũ tự đổi sang tên mới (`App.tsx` + `renameCollected`). Nội thất 1055 → 1027.
  30/12/2026: 3c nhận thêm món wiki xoá hẳn tên cũ (so với dữ liệu lần chạy trước), nối bí danh nhiều chặng; đã bù 38 món sót từ các đợt trước.
  Bước 3d: món chưa có ảnh dùng ảnh đại diện trang (4 nhà). Còn 46 món wiki chưa có ảnh (đa số quần áo Campus / Tomato / mắt / lông mày) — chờ wiki.
  Chỉ hỏi chuyển hướng cho món có ảnh lạ (không phải "<tên> Icon.png") — ~300 tên, 7 lượt; truy vấn liệt kê mọi trang chuyển hướng
  (`generator=allpages`) bị Cloudflare của wiki chặn → không dùng.
- Nấu ăn + tên Việt món ăn (04/12/2026): trang `#/nau-an` (`src/pages/Cooking.tsx`, menu Thêm + ô Trang chủ) vẽ công thức bằng icon:
  dụng cụ : ô + ô …; ô nhiều lựa chọn có chữ "hoặc"; ô viền nét đứt là **nhóm** (Fruit, Meat…, bấm để lọc các món dùng nhóm đó);
  ô đòi độ hiếm có nhãn độ hiếm. Lọc `?q=` (tên món / nguyên liệu, Anh hoặc Việt), `?dc=` (dụng cụ). Chia theo phân loại món.
  Chi tiết món có khối "Công thức" cùng kiểu (`DishRecipe` trong `src/components/NauAn.tsx`); dòng chữ "Công thức" cũ đã bỏ.
  Icon nhóm / dụng cụ: script bước 3f → `public/data/nau-an.json` (thử "<nhóm> Icon.png", bỏ " (Type)", rồi chữ cuối; nhóm không có icon → cảnh báo).
  Icon nhóm của wiki là hình trắng → CSS đặt trên nền tròn tím đậm.
  **Tên Việt** (người dùng chọn): chỉ món ăn, nguyên liệu nấu, nhóm nguyên liệu. Chế độ VI: tên Việt to + tên Anh nhỏ (`Ten` trong
  `src/components/Ten.tsx`); EN: như cũ. Tìm kiếm (`#/tim`), danh sách Món ăn, bộ lọc Nguyên liệu tìm được bằng cả hai tên.
  Thứ tự ưu tiên (`useNames` trong `src/lib/lang.tsx`): `public/dich/vi-ten.json` mục `game` (tên theo ảnh game — người dùng chọn ảnh game
  thắng wiki khi khác, 09/12/2026) > `public/data/ten-vi.json` (tên Việt ô "Other Languages" → vi của trang wiki, script bước 3f lấy mỗi ngày;
  giữ file cũ nếu tụt hơn nửa; 48 món ngày 11/12, trùng ảnh game trừ 2 món: Fruity Seafood Laksa, Tranquil Fruity Rice Brew)
  > mục `tam` (AI tạm dịch, web hiện dấu * kèm giải thích).
  Người dùng gửi ảnh game → thêm `"Tên Anh": "Tên Việt"` vào mục `game` (không cần xoá ở `tam`), viết hoa chữ đầu như tên chính thức. Cách đặt tên tạm: mục cuối `scripts/huong-dan-dich.md`.
  **Ảnh sách công thức trong game** (09/12/2026, bài FB nhóm Petit Planet Vietnamese người dùng gửi, 17 ảnh, ~166 món): mục `game` có tên chính thức
  của 117 / 118 món wiki (còn Grilled Shrimp & Lobster Fruit Platter: không thấy trong ảnh) + 49 nguyên liệu / nhóm (Cá Nước Ngọt, Đồ Chay = Produce,
  Món Thịt = Meat (Type)…). Hai tên đổi theo ảnh này: Đá Xay Táo Tre, Cơm Chiên Rau Củ Bà Nấu. Đọc chưa chắc (chữ nhỏ):
  Trứng Hấp Nhum Biển Nồi Gai, Súp Cà Chua Măng Đến Đỏ (Súp Tôm Cá Đẹp Trai: wiki ghi giống → đúng); ghép chưa chắc: Salad Rau Củ = Field & Orchard Salad.
  Wiki đổi tên Anh 6 món (09/12/2026, công thức giữ nguyên) → tên Việt chuyển theo: Simmered Fish and Bamboo Soup, Hearty Mixed Stew,
  Crystal Fish Rice, Pineapple Fish Skewers, Garden Fresh Pizza, Tranquil Fruity Rice Brew. Wiki thêm 12 món trùng nhóm ảnh game (11 ngày 09/12, Hexian Fruit Blend 11/12) → đã gắn tên Việt, bỏ khỏi `MON_ANH_GAME`.
  Từ điển chữ ngắn theo game: hiệu ứng (Mighty Strike = Chặt Phá Mạnh Tay, Power Spread = Gieo Rắc Mạnh Mẽ, Quick Tilling = Xới Đất Nhanh,
  Angler's Strength = Sức Mạnh Câu Cá, Lightfoot = Bước Chân Nhẹ Nhàng, I/II/III = Bậc 1/2/3, Food Poisoning = Hương Vị Bí Ẩn), loại món
  (Canh Súp, Món Hầm, Món Xào, Xiên Nướng, Đồ Chiên, Tráng Miệng, Đồ Uống), nhóm món (Món Chủ Đạo, Món Đãi Khách, Bí Quyết, Đại Tiệc Kỳ Tích;
  "Món thường ngày" chưa thấy tên game). Ô nguyên liệu chế độ VI: Rare = Đặc Biệt, Stellar = Cao Cấp (`useQualityLabel` trong NauAn.tsx; độ hiếm món vẫn tiếng Anh).
  `src/noi-dung/mon-anh-game.ts`: `KHAC_WIKI` (13 món ảnh ghi khác wiki — 09/12/2026 wiki đã sửa khớp 3 món, web còn hiện 10 → dòng "Ảnh game ghi: …" dưới công thức, tự ẩn khi wiki sửa khớp;
  gồm 4 món hiệu ứng "Lan Tỏa Niềm Vui" wiki chưa có) + `MON_ANH_GAME` (36 món wiki chưa có → nhóm cuối trang Nấu ăn, tự ẩn khi có món wiki
  cùng tên Việt; wiki thêm món mới thì thêm tên Anh → tên Việt vào mục `game`). Ảnh cắt mất bậc hiệu ứng → web ghi "Bậc ?".
  Cấp nấu ăn (05/12/2026): script bước 3f đọc thêm bảng "Cooking Skill" của trang wiki "Cooking" → `nau-an.json` mục `skill`
  (cấp, EXP lên cấp, EXP cộng dồn, mở khoá, danh hiệu nhóm cấp; đọc lỗi thì giữ bảng cũ). Wiki chỉ ghi mỗi cấp mở thêm BAO NHIÊU món,
  không ghi món nào → web chia theo nhóm cấp từ phân loại món (`src/lib/cap-nau-an.ts`, `COOK_TIERS`): Cấp 1–4 = Everyday,
  5–7 = Signature, 8–9 = Banquet, Bí Quyết (Secret) không có trong bảng cấp → nhóm "không theo cấp".
  Wiki đổi chữ (12/2026): phân loại "Simple / Signature / Banquet / Secret", loại "Vegetarian Dish / Mixed Dish" → web gộp về tên cũ
  (`FIELD_ALIASES` trong `src/lib/data.ts`, chỉ trường category / type; `scripts/qua-tang.mjs` gộp loại món để quà "Veggie" của hàng xóm khớp).
  Wiki có thêm trường `cooklv` (cấp nấu từng món, 60 / 129 món) — chưa dùng. Wiki đổi mốc cấp thì sửa `from` / `to` ở đó.
  Trang Nấu ăn: nhóm theo cấp, nút lọc `?cap=1-4|5-7|8-9|bi-truyen`, bảng cấp thu gọn ở đầu (chữ mở khoá dịch bằng `unlockVi`, EN giữ nguyên).
  Danh sách Món ăn có bộ lọc "Cấp nấu ăn" (`?cap=Cấp 1–4`…, nhóm cuối đổi thành "Bí Quyết (không theo cấp)" ngày 09/12/2026); bộ lọc có thể khai `order` (thứ tự cố định) trong `sections.ts`.
  Ảnh: icon nhóm, nguyên liệu tải chập chờn trong khung xem trước của app (ô chữ cái) — kiểm bằng curl, đều 200.
- Quà tặng hàng xóm bằng hình (05/12/2026, theo ảnh hướng dẫn trong game người dùng gửi): chi tiết hàng xóm có khối "Quà tặng"
  (Rất thích / Thích / Không thích) thay 3 dòng chữ cũ, rồi "Phần thưởng Keepsakes" (giai đoạn, ảnh, số lượng, giá Footprint) và "Bond Talent"
  (`src/components/QuaTang.tsx`). Điểm Gắn kết ghi theo trang wiki "Neighbors" (người dùng chọn): Rất thích +2 đến +4, Thích +1 đến +2,
  Không thích = từ chối nhận, không trừ điểm. Quà là món có trang → ảnh món, tên Việt nếu có (`Ten`).
  Quà là nhóm (màu, chất liệu, kiểu nội thất / quần áo / món, loại sinh vật, "Contains X"…) → `public/data/qua-tang.json` do `scripts/qua-tang.mjs`
  tạo (bước 4c của lay-du-lieu, chạy riêng được: `node scripts/qua-tang.mjs`): chọn món ví dụ (ưu tiên tên có chữ của nhóm, chỉ thuộc một nhóm,
  độ hiếm thấp) + link danh sách đã lọc (`#/noi-that?color=Red`, `#/nau-an?q=Fish`, `#/noi-that?q=Bookshelf`). Lúc ghi: 56 nhóm, đủ hình, mọi link ra kết quả.
  Keepsakes / Bond Talent đọc thẳng từ bảng trong `pages/<hàng xóm>.json` (DOMParser, h2 id Keepsakes / Bond_Talents); mô tả Bond Talent
  dịch qua `vi-trang.json`. Tên Keepsake / Bond Talent giữ tiếng Anh. Glenn, Elsasani, Mobai, Mors, Trixie: wiki chưa ghi quà → không hiện khối.
  Ô chữ cái là wiki chưa có ảnh (Glistening Fruit Pie, Tidal Wave Yogurt, Reaction: Go Ahead của Harpeno).
- Starsea mùa Tuyết Rơi (12/12/2026, người dùng gửi bài Facebook, chọn "trang riêng"): `#/starsea-tuyet-roi` (`src/pages/StarseaSnowfall.tsx`,
  menu Thêm + ô Trang chủ, icon Welcoming Pine). Dữ liệu viết tay `src/noi-dung/starsea-tuyet-roi.ts`: 12 Islet, sinh vật theo loại, tài nguyên,
  đố máy hát (Gramophone) 5 đảo (2, 4, 7, 9, 11), 3 hàng xóm có thể gặp. Nguồn: cẩm nang ảnh của Niiyu.chan28, TXH GAMING Việt hóa
  (nhóm Facebook Petit Planet Vietnamese) — ghi nguồn cuối trang, KHÔNG dùng lại ảnh của họ, chỉ icon wiki. Wiki chưa có trang từng Islet.
  Tên đã khớp với search.json; chỗ sửa theo icon: "Violet" = Stock, ô "Deep-Sea Lobster" thứ 2 ở Beach = Regal Thorny Oyster, "Cây Thông" Snowmine = Fir.
  2 món không có trang wiki để dạng chữ ("Cây Việt Quất lớn", "Hạt Welcoming Pine"). Lọc `?q=` (tên Anh / Việt / tên Islet) và `?loai=freshwater|sea|shore|insect|do`.
- Hướng dẫn xây "Ao cá 8 hồ + bãi côn trùng" (12/12/2026, người dùng đang xây thử theo bộ ảnh của weep, UID 800290087): `#/huong-dan/ao-ca-8-ho`
  (`src/pages/AoCa8Ho.tsx`, route đặt TRƯỚC route trang wiki của Hướng dẫn; khối "Hướng dẫn xây đảo" ở đầu trang Hướng dẫn). Dữ liệu `src/noi-dung/ao-ca-8-ho.ts`:
  bản đồ 54×54 ô ĐẤT vẽ SVG, ô NỀN lệch nửa ô (nền 54 ô đất = 53 ô nền có ô giữa — người dùng phát hiện). 7 bước, bấm bước nào hiện lớp bước đó.
  Bước 1, 2, 5 đã đối chiếu; bước 3, 4, 6, 7 đo từ ảnh (`verified: false` → nhãn "Đang kiểm chứng") — người dùng gửi ảnh xây thật thì sửa số và đổi verified.
  Danh sách cá / côn trùng lấy từ creatures.json theo habitat (River, Lowland Lake, Mountain Lake, Waterfall Downstream, Near Flowers/Shrubs, Tree Trunk, Near Cliffs, Grassland),
  bỏ đặc sản Islet, nhóm rỗng tự ẩn. Không dùng lại ảnh gốc, ghi nguồn cuối trang.
- **Lấy dữ liệu tự động đang hỏng (từ 05/12/2026):** lượt chạy `cap-nhat.yml` xanh nhưng gần hết yêu cầu tới wiki bị Cloudflare trả 403
  "Just a moment…" (màn kiểm tra trình duyệt, xác nhận qua cảnh báo vàng lượt chạy 10/12) → script giữ bản cũ. Máy người dùng thì lấy được.
  Không lách bộ chặn. Script in `::warning::` / `::notice::` → đọc bằng API `check-runs/<job id>/annotations` (không cần đăng nhập).
  **Đã chuyển sang chạy hẹn giờ trên máy người dùng (11/12/2026, người dùng chọn):** bản sao riêng `D:\Game\Claude Project\Web\Petit Helper - tu dong`
  (không sửa file trong đó; `core.autocrlf false` để script không báo đổi giả), `scripts/tu-dong-cap-nhat.ps1 -Viec du-lieu|code` (UTF-8 có BOM cho PowerShell 5.1; khoá Mutex để 2 lịch không chồng;
  bản sao bẩn thì dừng; node lỗi thì bỏ dữ liệu dở; commit chưa đẩy thì lần sau đẩy tiếp), Task Scheduler "Petit Helper - du lieu wiki" 6:00 mỗi ngày
  + "Petit Helper - code game" mỗi giờ phút 17, chạy ẩn (`conhost.exe --headless`), chỉ khi đăng nhập, lỡ giờ chạy bù. Nhật ký `tu-dong.log` trong bản sao;
  `scripts/mon-chua-ten-viet.mjs` ghi món ăn mới chưa có tên Việt → người dùng nhắn thì ghép tên. Lịch `schedule` của 2 workflow đã bỏ (còn push + chạy tay).
  Sửa script tự động: sửa ở thư mục làm việc, commit + push — bản sao tự `git pull` lần chạy sau.
  Cập nhật tay (người dùng nói "cập nhật web theo wiki"): `git pull` → chạy script ở máy → so số món / giá trị category, type / tên Việt wiki
  với bản trước → món ăn mới trùng nhóm ảnh game thì ghép tên (mục `game`) + bỏ khỏi `MON_ANH_GAME` → `npm run build`, thử → commit + push.
- Wiki 09/12: 10 món Tóc & trang điểm vẫn chưa có ảnh (lông mày, Silky Long Hair, Sunlit Eyes); nhóm quà "Study Supplies" mất hình (wiki gỡ hết món loại đó).
- Chưa làm (để đợt sau): các trang wiki lẻ ngoài ~55 trang đã lấy (trang con Story/Gallery của hàng xóm, trang từng món).
- Dữ liệu wiki có chỗ không đồng nhất: độ hiếm vừa "Common/Uncommon/Rare" vừa "Gray/Green/Blue" (chưa gộp — chờ người dùng xác nhận
  có phải một không); 4 hàng xóm thiếu thiên hà, Trixie thiếu sinh nhật — web hiện đúng như wiki.

## Công cụ
- Kho quy trình: `D:\Game\Claude Project\_Kho quy trinh`; loại: Khác — chỉ dùng chung (`chung\`). Không có file khung riêng.
- Node 22+ (máy hiện có Node 24), Vite 7, React 19, TypeScript 5.9. Không có công cụ ngoài giữ file — AI sửa thẳng mọi file.
- `public/data/` do script sinh ra — không sửa tay, chạy `npm run data`. `public/dich/` (từ điển dịch) viết tay — script không ghi đè.
- Máy chủ đồng bộ: thư mục `may-chu-dong-bo/` có package riêng (wrangler 231MB trong `node_modules`, không commit);
  đăng bản mới `npm run deploy` trong thư mục đó — đây là việc ra bên ngoài, hỏi người dùng trước. Chi tiết: `may-chu-dong-bo/README.md`.
  Thử máy chủ ở máy (`npx wrangler dev` chạy nền): dừng xong phải tắt hẳn tiến trình node wrangler + workerd (xem BAI-HOC "máy chủ thử cũ"),
  rồi kiểm cổng 8787 trống. Thử máy chủ thật thì không gửi header `CF-Connecting-IP` (Cloudflare trả 403).
- Lệnh tìm chữ chưa dịch: `npm run chua-dich` → `dich-tam/chua-dich.json` (thư mục `dich-tam/` không commit).
- Lệnh kiểm tra: `npm run check` (tsc). Build: `npm run build` (ra `dist/`, đã có trong `.gitignore`).
- Cách AI tự chạy thử: `preview_start` tên `petit-helper-ai-test` (`.claude/launch.json`, cổng 5291); thử xong `preview_stop`.
  **Trình duyệt của app không tải được ảnh** (`cdn.petitplanet.wiki` chặn trình duyệt có chữ "Claude" — 403); ảnh hiện ô chữ cái thay thế.
  Không lách; nhờ người dùng xem ảnh bằng trình duyệt của họ. Kiểm ảnh có trên wiki bằng API `action=query&titles=File:...`.
- Mục Code game (`#/code`, 03/12/2026): `scripts/lay-code.mjs` đọc trang wiki "Redemption Code" (mẫu `{{Code Row|code;code|máy chủ|notacode=|quà*sl;…|ngày thấy|hạn|ghi chú|ref=}}`)
  → `public/data/codes.json`. Wiki lỗi / không ra code → giữ file cũ, chỉ cảnh báo (không làm đỏ workflow). Workflow `code-game.yml` chạy phút 17 mỗi giờ:
  có đổi mới commit + build + deploy; workflow hằng ngày cũng chạy script này. Hạn chỉ có ngày → hết hạn 23:59:59 UTC ngày đó;
  web tự xếp "Còn dùng được" / "Đã hết hạn" theo giờ máy người xem. Trang chủ có ô `HomeCodes` (ẩn khi không còn code). Trình duyệt người xem
  không gọi thẳng wiki được (Cloudflare chặn yêu cầu có Origin) → phải đi qua GitHub. Nút Chép dùng `navigator.clipboard`, có cách dự phòng.
  Code ghi tay (03/12/2026, đã đưa máy chủ lên): bảng `code_tay` + `code_an` (code wiki bị ẩn) trên D1, API `/v1/code` (`may-chu-dong-bo/src/code-tay.js`),
  web `src/lib/code-tay.ts` + `Codes.tsx` gộp với code wiki. Quản lý = mật khẩu Góp ý (`AdminBox` dùng chung, khoá lưu chung trong trình duyệt):
  thêm / sửa / báo hết hạn / xoá code ghi tay, ẩn / hiện code wiki. Hạn ghi tay = 23:59 giờ VN. Trùng code wiki đang hiện → người xem chỉ thấy bản wiki.
  Đã thêm 4 code từ ảnh @PetitPlanet_G8 (PetitPlanetopen, PetitPlanetNew, PetitPlanetChristmas, PetitPlanet0412): chưa xác thực, quà / hạn / máy chủ chưa rõ.
- API wiki: `https://petitplanet.wiki/api.php`. Truy vấn Bucket: `action=bucket&query=bucket('<tên>').select(...).limit(..).run()`.
  Dùng `formatversion=2` (trường BOOLEAN ra true/false). Bộ chặn của wiki từng chặn URL có ký tự `|` chưa mã hoá — luôn mã hoá tham số.
- `gh` (GitHub CLI) chưa cài trên máy này (máy Windows của người dùng).
- Phiên Claude Code trên đám mây: mạng chặn `petitplanet.wiki` / `cdn.petitplanet.wiki` (403 ở proxy) → không chạy được `npm run data`,
  không thử được ảnh. Chạy thử web bằng Playwright + `npx vite preview` (không có `preview_start`). Chỉ được push nhánh `claude/…`, web chỉ cập nhật khi vào `main`.
- Lệnh quen của người dùng: chưa có.

## Build và phát hành
- GitHub Pages qua GitHub Actions (`cap-nhat.yml`): lịch hằng ngày + chạy tay (lấy dữ liệu, commit `public/data` nếu đổi, build, deploy);
  `code-game.yml` mỗi giờ chỉ lấy code game, không đổi thì không deploy (concurrency `pages` chỉ đặt ở job deploy);
  push lên `main` thì chỉ build + deploy. `vite.config.ts` dùng `base: './'` và định tuyến `#/` nên chạy được ở `/<tên-repo>/`.
- Commit / push dự án: chỉ khi người dùng bảo.

## Quy tắc riêng khi sửa
- Giấy phép CC BY-NC-SA 4.0 của wiki: luôn giữ dòng ghi nguồn ở chân trang (nguyên văn trong `src/components/Layout.tsx`),
  không thêm quảng cáo / thu phí / tính năng thương mại.
- Lịch sự với wiki: giữ độ trễ giữa các yêu cầu (~0,8 giây), không tải ảnh hàng loạt, không lách bộ chặn của wiki.
- Giao diện tiếng Việt; tên đồ, độ hiếm, tên nơi chốn, tên cửa hàng / tính năng giữ tiếng Anh như trong game (cả trong bản dịch).
  Ngoại lệ từ 04/12/2026: món ăn, nguyên liệu nấu, nhóm nguyên liệu có tên Việt (lớp tên riêng `useNames`, không qua từ điển chữ ngắn).
