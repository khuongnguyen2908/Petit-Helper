# Sổ bài học

Những lỗi đã gặp và đã sửa trong dự án này. Trước mỗi việc có sửa file: đọc **Luôn nhớ** và **Mục lục**, rồi chỉ đọc nhóm khớp
với việc sắp làm. Bài dùng được cho dự án khác thì ghi thêm vào kho (chung/BAI-HOC-CHUNG.md).
Quy trình và lúc nào cần ghi: `.claude/skills/quy-trinh-lam-viec/SKILL.md`.

## Luôn nhớ
- Trình duyệt của app không tải được ảnh / trang của petitplanet.wiki (chặn chữ "Claude") — không lách; thử link ảnh web sinh ra bằng `fetch` UA Chrome, rồi nhờ người dùng xem.
  (03/12/2026 làm Banner: lần đầu ảnh lỗi hết, tải lại trang thì ảnh wiki hiện bình thường — có lúc chặn có lúc không; ảnh lỗi thì kiểm bằng curl trước khi kết luận.)
- Sau khi sửa script lấy dữ liệu: xem số dòng từng bảng in ra, so với lần trước; tụt mạnh là lỗi script, không phải wiki.

## Mục lục
| Nhóm | Đọc khi | Các bài |
|---|---|---|
| 1. Lấy dữ liệu từ wiki | Sửa `scripts/lay-du-lieu.mjs`, thêm bảng / trang mới, viết số liệu tay, dữ liệu web không đổi | Cập nhật tự động trên máy báo "đổi" giả; Lượt chạy tự động xanh mà dữ liệu đứng yên; Wiki đổi chữ phân loại làm web chia nhóm sai; Icon nhóm nguyên liệu trỏ vào file không có (nhiều tên cùng chuyển về một file); Công thức lai hoa: tên gõ sai, loài bị tách đôi; Trình duyệt người xem không gọi thẳng API wiki được; Món wiki đã đổi tên hiện 2 lần / mất dấu "Đã có"; Trang wiki của bản thử nghiệm bị coi như bản chính thức; Số liệu viết tay theo bản tóm tắt bị hiểu sai; Bảng wiki thiếu món so với trang; Bảng ra 0 dòng vì trường true/false; Wiki chặn trình duyệt của app |
| 2. Giao diện web, máy chủ | Sửa danh sách, bộ lọc, bảng chi tiết, điều hướng, ảnh, bảng rộng, chạy thử máy chủ Cloudflare | Banner trượt: ảnh slide sau trống; Thử máy chủ ở máy ra kết quả cũ; Bảng rộng làm cả trang tràn ngang trên điện thoại; Ảnh không hiện: xin cỡ ảnh máy chủ không có; Bộ lọc mất khi bấm Back, nút × để lại lịch sử thừa |
| 3. Dịch tiếng Việt | Thêm / sửa từ điển `public/dich/`, dịch trang wiki, chia việc dịch cho nhiều AI, chép tên từ ảnh game | Chép công thức / tên từ ảnh game người chơi chia sẻ; Nhiều AI dịch song song ra bản lệch nhau [đã đưa vào kho] |
| 4. Bản đồ petitmaker | Viết script thêm / sửa đồ trong file bản đồ `ban-do-petitmaker/`, rồi Import vào petitmaker.cc | Ô đường sát chân tường bị dời lên đỉnh tường; logo tự chế khác logo thật; Gỡ khu cũ bằng cách so 2 bản đồ thì sót ô trùng giá trị; Repair xoá món / cắt nước khi thêm khu câu; Import báo Repair: món cỡ lẻ bị dời nửa ô; Tải vùng tự ước tính thấp hơn số của trang |

Mẫu một bài (ghi vào đúng nhóm, mới nhất lên đầu nhóm; trùng chủ đề thì bổ sung bài cũ; tối đa khoảng 8 dòng):

    ### Tên lỗi
    - Ngày: dd/mm/yyyy
    - Chuyện gì xảy ra: người dùng thấy gì
    - Nguyên nhân: vì sao bị
    - Đã sửa thế nào: file, chỗ nào
    - Lần sau tránh bằng cách: làm gì cụ thể để không bị lại

---

## 1. Lấy dữ liệu từ wiki

### Cập nhật tự động trên máy báo "đổi" giả
- Ngày: 11/12/2026
- Chuyện gì xảy ra: lần chạy thử lịch dữ liệu, nhật ký ghi "Có thay đổi: creatures, furniture, …" dù chỉ `items`, `lai-hoa` đổi thật (wiki đổi tên hoa Violet → Stock).
- Nguyên nhân: bản sao clone với `core.autocrlf true` → file JSON checkout CRLF; script so chữ với bản LF mới nên tưởng đổi (git thì không thấy khác).
- Đã sửa thế nào: bản sao `git config core.autocrlf false` + checkout lại; chạy lại ra "Không có gì thay đổi".
- Lần sau tránh bằng cách: clone mới bản sao tự động thì đặt `core.autocrlf false` ngay. Chi tiết cách làm lịch chạy: kho, bài "Lịch chạy script trên Windows".
  Wiki đổi tên món: Mẹo (`src/noi-dung/meo.ts`) ghi tên Anh cố định → sau mỗi lần dữ liệu đổi, so tên trong Mẹo với `items.json`.

### Lượt chạy tự động xanh mà dữ liệu đứng yên
- Ngày: 09/12/2026
- Chuyện gì xảy ra: món Tóc & trang điểm vẫn hiện Gardevoir dù wiki đã đăng ảnh từ 06/12; `meta.json` `dataUpdatedAt` đứng 04/12, Actions ngày nào cũng xanh.
- Nguyên nhân: lấy bảng lỗi thì script "giữ bản cũ" + chỉ in cảnh báo vào nhật ký (phải đăng nhập mới đọc) → không ai thấy. Lỗi gốc (biết 11/12 nhờ cảnh báo vàng): Cloudflare của wiki trả 403 "Just a moment…" cho máy GitHub.
- Đã sửa thế nào: chạy tay ở máy để cập nhật; script in `::warning::` / `::notice::` khi chạy trên Actions (khung vàng ở trang run, xem không cần đăng nhập).
- Lần sau tránh bằng cách: người dùng báo "thiếu ảnh / thiếu món" → so `dataUpdatedAt` trên web thật và giờ đăng file trên wiki (API `imageinfo` `timestamp`) trước khi sửa giao diện.
  Bước tự động "giữ bản cũ" thì luôn phải để lại dấu thấy được (cảnh báo / annotation), không chỉ dòng log.

### Wiki đổi chữ phân loại làm web chia nhóm sai
- Ngày: 09/12/2026
- Chuyện gì xảy ra: sau khi lấy dữ liệu mới, trang Nấu ăn gom 118 món vào "Chưa rõ phân loại"; quà "Veggie" của hàng xóm mất bộ lọc; bộ lọc hiện "Vegetarian Dish" tiếng Anh.
- Nguyên nhân: wiki đổi giá trị "Everyday Dishes" → "Simple", "Signature Dishes" → "Signature"…, loại "Veggie" → "Vegetarian Dish"; code + từ điển so khớp tên cũ.
- Đã sửa thế nào: `FIELD_ALIASES` trong `src/lib/data.ts` (theo trường) gộp tên mới về tên cũ; `scripts/qua-tang.mjs` gộp loại món trước khi so.
- 30/12/2026 lặp lại ở chỗ khác: trang hàng xóm (Rebella) cũng đổi "Veggie" → "Vegetarian Dish", ô quà mất link → thêm `likes` / `loves` / `dislikes` vào `FIELD_ALIASES`, `qua-tang.mjs` gộp cả tên nhóm quà.
- Lần sau tránh bằng cách: sau mỗi lần dữ liệu đổi nhiều, đếm giá trị `category` / `type` từng bảng (Counter) so với bản cũ (`git show HEAD:…`), và mở trang Nấu ăn xem số nhóm.
  Đổi tên món tiếng Anh: so món mất / món mới theo công thức để chuyển tên Việt (`vi-ten.json` mục `game`).

### Icon nhóm nguyên liệu trỏ vào file không có (nhiều tên cùng chuyển về một file)
- Ngày: 04/12/2026
- Chuyện gì xảy ra: trang Nấu ăn, ô nhóm Shrimp / Red Fruit / Green Vegetable… hiện ô chữ cái; curl ảnh thu nhỏ trả 404.
- Nguyên nhân: `resolveFiles` lập bảng chuyển hướng theo file đích → "Shrimp Icon" và "Lobster Icon" cùng về "Shrimp & Lobster Icon", tên sau ghi đè tên trước;
  tên bị mất không có trong kết quả (undefined) nên bị hiểu là "file có thật".
- Đã sửa thế nào: `scripts/lay-du-lieu.mjs` `resolveFiles` đi theo từng dòng `redirects` của API (mỗi tên đã hỏi một kết quả); ghi lại `nau-an.json`.
- Lần sau tránh bằng cách: đọc kết quả API chuyển hướng theo tên đã hỏi, không theo trang đích; sau khi lấy tên file, curl thử vài ảnh trước khi tin.
  Icon nhóm của wiki là hình trắng (vẽ cho nền tối) — ảnh "tải được mà không thấy" thì thử đổi nền trước khi nghi file.

### Công thức lai hoa: tên gõ sai, loài bị tách đôi
- Ngày: 03/12/2026
- Chuyện gì xảy ra: trang Lai hoa hiện "Fuschia Moss Rose" như một màu gốc; Lily, Mooncycle Rose… mỗi loài bị tách thành 2 khung (React báo trùng key, trang còn sót khung lặp).
- Nguyên nhân: công thức lai không có bảng Bucket, chỉ ghi trong `{{Recipe … type = Flower Breeding}}` trên trang từng hoa lai — 2 trang gõ sai "Fuschia".
  Web chia loài theo hoa nối nhau qua công thức, nhưng một loài có thể gồm vài nhánh không nối nhau (White + Yellow → Golden Yellow; Teal → Mauve → Black Velvet).
- Đã sửa thế nào: script bước 3e đổi tên bố mẹ lạ sang tên hoa gần giống duy nhất (khác ≤ 2 chữ, in dòng báo); `src/lib/lai-hoa.ts` gộp các nhánh cùng tên loài.
- Lần sau tránh bằng cách: dữ liệu đọc từ khung trên trang wiki → kiểm mọi tên tham chiếu có trong bảng món; nhóm theo quan hệ thì đếm số nhóm so với con số mong đợi (13 loài) trước khi báo xong.

### Trình duyệt người xem không gọi thẳng API wiki được
- Ngày: 03/12/2026
- Chuyện gì xảy ra: muốn mục Code game tự lấy code "liên tục" ngay trên trình duyệt người xem.
- Nguyên nhân: API wiki trả 403 (Cloudflare) cho yêu cầu có header `Origin` như trình duyệt gửi — không có CORS cho web khác.
- Đã sửa thế nào: lấy qua GitHub Actions (`scripts/lay-code.mjs` + `code-game.yml` mỗi giờ), web chỉ đọc `public/data/codes.json`.
- Lần sau tránh bằng cách: dữ liệu wiki cần "mới liên tục" thì làm workflow chạy dày + chỉ deploy khi đổi; đừng giả UA / lách bộ chặn.

### Món wiki đã đổi tên hiện 2 lần, bản tên cũ không có ảnh; mất dấu "Đã có"
- Ngày: 03/12/2026
- Chuyện gì xảy ra: "Azure Crystalline Window" không có ảnh; thật ra wiki đã đổi tên thành "Snowlit Lake Window" (web có cả hai).
- Nguyên nhân: bảng Bucket của wiki còn dòng tên cũ; trang tên cũ thành trang chuyển hướng, file ảnh tên cũ bị xoá.
- Đã sửa thế nào: `lay-du-lieu.mjs` bước 3c (`fetchRedirects`) bỏ dòng tên cũ, ghi `doi-ten.json`; web chuyển link + "Đã có" sang tên mới.
- Lần sau tránh bằng cách: món mất ảnh → hỏi wiki trang đó có chuyển hướng không trước khi kết luận "wiki chưa có ảnh".
  Truy vấn liệt kê cả wiki (`generator=allpages`) bị Cloudflare chặn — hỏi theo nhóm 50 tên cụ thể.
- 30/12/2026, sót kiểu đổi tên thứ hai: wiki xoá hẳn dòng tên cũ (chỉ còn tên mới) → bước 3c không thấy, dấu "Đã có" + link cũ của 70 món mất
  (32 món đợt 30/12, 38 món các đợt trước). Sửa: 3c so thêm với dữ liệu lần chạy trước (`gone`), bí danh A → B mà B đổi tiếp thì nối thẳng A → C.
  Sau mỗi lần lấy dữ liệu: có tên biến mất thì xem dòng "đổi tên: … món wiki dời hẳn" và số dòng `doi-ten.json` có tăng theo không.

### Trang wiki của bản thử nghiệm bị coi như bản chính thức
- Ngày: 03/12/2026
- Chuyện gì xảy ra: người dùng thấy banner trang phục "chưa bắt đầu mà đã kết thúc" (20/9 – 19/10/2026, trước ngày ra game 4/12).
- Nguyên nhân: wiki giữ trang banner của Final Beta Test, có `{{Beta|Final Beta Test}}` ở đầu trang; script không đọc nhãn này.
- Đã sửa thế nào: `bannerFromPage` ghi `beta`; web xếp vào nhóm "Bản thử nghiệm". Banner chính thức chưa có trang → ô chờ, không đoán giờ.
- Lần sau tránh bằng cách: lấy loại trang mới từ wiki → xem trang có `{{Beta…}}` / ngày trước ngày ra game không, tách riêng ngay từ đầu.

### Số liệu viết tay theo trí nhớ / bản tóm tắt bị hiểu sai
- Ngày: 03/12/2026
- Chuyện gì xảy ra: trang Banner ghi Stellar "0.7109%, 1.0208% nếu tính cả bảo hiểm" và Seasonal Goods tốn "Curio Sea Whistle".
- Nguyên nhân: viết `src/noi-dung/banner.ts` theo ghi chú tóm tắt cũ. Trang wiki "Starsea Call" ghi "0.7109% -> 1.0208%" là tỉ lệ từng món
  (món Stellar khác nhau có tỉ lệ khác nhau — khớp số trong `banners.json`), và Seasonal Goods dùng **Sea Whistle**.
- Đã sửa thế nào: đọc lại wikitext trang qua API, sửa thành "0.7109% – 1.0208% (tuỳ món)", "1 Sea Whistle", đề bảng "Tỉ lệ ra mỗi món".
- Lần sau tránh bằng cách: số liệu viết tay (giá, tỉ lệ, tên tiền tệ) → đọc lại trang gốc ngay lúc viết, đối chiếu với dữ liệu script lấy được.

### Bảng dữ liệu của wiki thiếu nhiều món so với trang
- Ngày: 03/12/2026
- Chuyện gì xảy ra: web có 337 món Quần áo trong khi wiki có 683 trang; Nội thất, Vật phẩm cũng thiếu.
- Nguyên nhân: bảng Bucket chỉ có món mà trang đã được wiki ghi vào bảng; nhiều trang mới chưa vào.
- Đã sửa thế nào: `BUCKETS[].extra` trong `scripts/lay-du-lieu.mjs` — lấy danh mục, trang chưa có trong bảng thì đọc khung `{{X Infobox}}`
  (`parseTemplate`, `rowFromInfobox`). Sau sửa: Quần áo 697, Nội thất 1055, Vật phẩm 398, Bộ sưu tập 110 (11 bộ còn lại đã gỡ khỏi game).
- Lần sau tránh bằng cách: thêm mục mới thì so số dòng bảng với số trang trong danh mục (`prop=categoryinfo`).

### Bảng ra 0 dòng vì đọc sai trường true/false
- Ngày: 03/12/2026
- Chuyện gì xảy ra: lần chạy đầu, Quần áo / Món ăn / Vật phẩm / Bộ sưu tập ra 0 dòng (Sinh vật, Hàng xóm vẫn đủ).
- Nguyên nhân: API gọi với `formatversion=2` trả trường `removed` là `false` cho mọi dòng; script coi "có giá trị" là đã gỡ khỏi game nên lọc bỏ hết.
- Đã sửa thế nào: `cleanRow` trong `scripts/lay-du-lieu.mjs` — trường BOOLEAN chỉ là true khi giá trị đúng bằng `true`.
- Lần sau tránh bằng cách: đổi `formatversion` hay thêm trường kiểu BOOLEAN thì in thử vài dòng thô; luôn so số dòng in ra với lần trước.

### Wiki chặn trình duyệt của app (ảnh không hiện khi AI thử)
- Ngày: 03/12/2026
- Chuyện gì xảy ra: web thử trong trình duyệt của app không hiện ảnh nào; mở thẳng link ảnh ra trang "Sorry, you have been blocked" (403).
- Nguyên nhân: Cloudflare của wiki chặn user-agent có chữ "Claude" (robots.txt của wiki cũng chặn ClaudeBot). Chrome thường: 200.
- Đã sửa thế nào: không sửa (không lách). Kiểm ảnh có thật bằng API `titles=File:...`; ảnh lỗi thì web hiện ô chữ cái.
- Lần sau tránh bằng cách: kiểm phần ảnh bằng `curl` UA Chrome hoặc nhờ người dùng xem trên trình duyệt của họ; ghi rõ "chưa thấy ảnh" khi báo.

## 2. Giao diện web, máy chủ

### Banner trượt: ảnh slide sau trống [đã đưa vào kho]
- Ngày: 16/12/2026
- Chuyện gì xảy ra: banner sự kiện Trang chủ trượt sang slide 3, 5 thì khung ảnh trống một lúc.
- Nguyên nhân: `Img` đặt `loading="lazy"`; slide nằm ngoài khung (dời bằng `translateX`, `overflow: hidden`) nên trình duyệt chưa tải tới khi trượt vào.
- Đã sửa thế nào: `Img` thêm tuỳ chọn `eager` (`src/components/ui.tsx`), `EventSlider` dùng `eager`.
- Lần sau tránh bằng cách: ảnh trong slider / tab ẩn mà người xem sẽ chuyển tới ngay thì tải sẵn (`eager`); thử bằng cách bấm qua từng slide rồi chụp ngay.

### Thử máy chủ ở máy ra kết quả cũ: máy chủ thử cũ vẫn chiếm cổng [đã đưa vào kho]
- Ngày: 03/12/2026
- Chuyện gì xảy ra: làm Góp ý, mật khẩu quản lý thử đúng vẫn bị báo sai; log cho thấy máy chủ không có `ADMIN_KEY`.
- Nguyên nhân: `npx wrangler dev` chạy nền, dừng bằng TaskStop chỉ tắt `npx` — node wrangler + `workerd.exe` vẫn chạy và giữ cổng 8787
  (4 bản cũ từ lần làm Đồng bộ); yêu cầu đi vào bản cũ chưa đọc `.dev.vars`.
- Đã sửa thế nào: tắt mọi node có `wrangler dev` + workerd của dự án (PowerShell `Get-CimInstance Win32_Process`), kiểm cổng trống rồi chạy lại.
- Lần sau tránh bằng cách: trước khi chạy máy chủ thử và sau khi thử xong: `Get-NetTCPConnection -LocalPort 8787 -State Listen` phải rỗng.
  Thử máy chủ thật (workers.dev) không gắn header `CF-Connecting-IP` — Cloudflare trả 403 trước khi tới code.

### Bảng rộng làm cả trang tràn ngang trên điện thoại [chờ đưa vào kho]
- Ngày: 03/12/2026
- Chuyện gì xảy ra: bảng so sánh tiền tệ trong mục Mẹo (rộng 620px) đẩy cả trang tràn ngang ở màn 390px, thay vì chỉ bảng vuốt được.
- Nguyên nhân: ô mẹo là phần tử con của khung `display: grid`; con của grid / flex mặc định `min-width: auto` nên giãn theo nội dung,
  khung `overflow-x: auto` bọc bảng không có tác dụng.
- Đã sửa thế nào: `.tip { min-width: 0; }` trong `src/styles.css`.
- Lần sau tránh bằng cách: khung cuộn ngang nằm trong grid / flex thì đặt `min-width: 0` cho phần tử con chứa nó; thử ở màn 390px,
  kiểm `document.documentElement.scrollWidth > innerWidth` phải ra false.
- Bị lại (03/12/2026): chuyển bảng sang Hỏi đáp, ô `.faq` (con của grid `.faq-list`) chưa có `min-width: 0` → tràn lại. Đưa bảng / ảnh
  vào khung mới nào thì thêm `min-width: 0` cho khung đó luôn và đo lại scrollWidth.

### Ảnh không hiện trên web thật: xin cỡ ảnh mà máy chủ không có
- Ngày: 03/12/2026
- Chuyện gì xảy ra: người dùng mở web thật, hầu hết ảnh hiện ô chữ cái.
- Nguyên nhân: `cdn.petitplanet.wiki` không tự thu nhỏ theo yêu cầu — chỉ có sẵn cỡ mà trang wiki đang dùng (hay gặp 60/120/180/250/300),
  mỗi ảnh một khác; web xin 64/128/256 (+2x) → 404. Lúc làm chỉ kiểm "file có trên wiki" qua API, không thử tải đúng link web dùng.
- Đã sửa thế nào: `imageCandidates` (`src/lib/data.ts`) + `Img` (`src/components/ui.tsx`) thử lần lượt từng cỡ, cuối cùng ảnh gốc (luôn có).
- Lần sau tránh bằng cách: trình duyệt của app bị chặn thì vẫn phải thử tải đúng link ảnh web sinh ra bằng `curl` / `fetch` UA Chrome
  (vài chục ảnh mẫu, đi chậm) trước khi báo xong.

### Bộ lọc mất khi bấm Back, nút × để lại lịch sử thừa
- Ngày: 03/12/2026
- Chuyện gì xảy ra: lọc Nội thất còn 18 món, sang mục khác rồi Back thì về đủ 960; đóng chi tiết bằng × rồi Back thì chi tiết mở lại.
- Nguyên nhân: bộ lọc giữ trong bộ nhớ của trang (mất khi rời mục); nút × đẩy thêm một bước lịch sử thay vì lùi.
- Đã sửa thế nào: bộ lọc nằm trên đường dẫn (`#/noi-that?set=Bazaar&q=…`, `src/pages/Collection.tsx`, đổi bằng `go(…, true)`);
  × / Esc gọi `history.back()` nếu chi tiết mở từ danh sách, còn lại thay đường dẫn. `router.ts` tách `?…` trước khi giải mã.
- Lần sau tránh bằng cách: trạng thái người dùng muốn giữ khi Back / gửi link thì để trên đường dẫn; thử Back sau mỗi thao tác mở / đóng.

## 3. Dịch tiếng Việt

### Chép công thức / tên từ ảnh game người chơi chia sẻ (bài Facebook) [đã đưa vào kho]
- Ngày: 09/12/2026
- Chuyện gì xảy ra: người dùng gửi bài FB 17 ảnh sách công thức trong game bản Việt, nhờ cập nhật hết công thức; ảnh nhỏ, vài ảnh bị cắt.
- Cách làm đã chạy: đọc ảnh theo bài "Đọc ảnh trong bài Facebook" trong kho; chép ra file nháp `tên | loại | nguyên liệu | hiệu ứng`;
  so với dishes.json bằng script (khớp tên Việt → tên Anh), không so bằng mắt — script tìm ra thêm món lệch mà đọc tay bỏ sót.
- Chữ đọc chưa chắc / ảnh cắt: ghi lại trong GHI-CHU và nhờ người dùng xem; tên ảnh mới khác tên đã xác nhận trước thì hỏi trước khi đổi.

### Nhiều AI dịch song song ra bản lệch nhau [đã đưa vào kho]
- Ngày: 03/12/2026
- Chuyện gì xảy ra: chia 712 đoạn trang Hướng dẫn cho 4 AI dịch; gộp xong thấy phần 4 dịch cả tên thành tựu Footprint (phần 3 giữ tiếng Anh),
  một phần gọi người chơi "Người chăm hành tinh", các phần khác giữ "Planet Tender"; một câu "sắp ra mắt" bị dịch thành "đã ra mắt".
- Nguyên nhân: mỗi AI tự quyết những chỗ hướng dẫn dịch chưa nói (tên thành tựu, cách gọi người chơi).
- Đã sửa thế nào: sửa theo khoá trong `public/dich/vi-trang.json`; thêm mục "Dịch trang wiki theo đoạn" vào `scripts/huong-dan-dich.md`.
- Lần sau tránh bằng cách: trước khi chia, đọc lướt và ghi quyết định cho các loại chữ lặp (tên riêng, tên thành tựu, cách gọi người chơi, mục lịch sử)
  vào hướng dẫn chung; gộp xong soát chéo các khoá ngắn và các tên lặp giữa các phần.
  Đợt 2 (trang hàng xóm): đã chốt trước bảng từ nhưng các dòng lặp theo mẫu (Journey "Meet / Chat / Gifts…", "Reaction: X") vẫn ra 3 kiểu —
  lần sau tự dịch sẵn các mẫu lặp (lọc bằng regex) trước khi chia; lấy sẵn bản dịch có trong từ điển khác (đợt 2 lấy được 107 đoạn).

## 4. Bản đồ petitmaker

### Ô đường sát chân tường bị dời lên đỉnh tường; logo tự chế khác logo thật
- Ngày: 19/12/2026
- Chuyện gì xảy ra: (1) Import icon Trinh sát đoàn báo "2 moved": 2 ô Urban Asphalt cạnh tường Maria bị dời lên tường (tầng 4).
  (2) Người dùng gửi logo thật: icon lần 1 (tôi tự vẽ theo trí nhớ) đảo màu 2 cánh, sai kiểu lông, sai dáng khiên.
- Nguyên nhân: (1) ô đường cũng cần nền phẳng thêm 1 ô phải + dưới (lưới lệch nửa ô), script chỉ kiểm chính ô đó. (2) không hỏi mẫu trước khi vẽ.
- Đã sửa thế nào: `lam-icon-trinh-sat.py` kiểm ô (x..x+1, y..y+1) cho mọi ô lát; chia mẫu thẳng từ logo (`cong-cu/chia-logo-pixel.py`).
- Lần sau tránh bằng cách: luật "chân + 1 ô" áp cho cả đường; vẽ hình theo logo / nhân vật có thật thì xin ảnh mẫu trước,
  chọn màu đường theo ảnh vân của petitmaker (`/assets/path-*.webp`), không theo `color` trong catalog.

### Gỡ khu cũ bằng cách so 2 bản đồ thì sót ô trùng giá trị
- Ngày: 19/12/2026
- Chuyện gì xảy ra: làm icon Trinh sát đoàn thay khu câu cá, script báo "không có chỗ trống" dù khu câu đã san.
- Nguyên nhân: tìm ô khu câu bằng cách so ô đất với bản trước; hồ dưới thác (t2:0) nằm đúng chỗ hồ nhỏ cũ (cũng t2:0) nên không thấy khác → còn nước.
- Đã sửa thế nào: `lam-icon-trinh-sat.py` san thêm mọi ô nước trong góc đông bắc; assert ô san phải là cỏ.
- Lần sau tránh bằng cách: gỡ một khu thì lấy theo vùng + loại ô (nước, núi), không chỉ theo chỗ khác nhau; vẽ ảnh tổng quan trước khi chọn chỗ.
  Pixel art trên đảo: dùng ô đường 1×1 (29 màu, tải 0, không xoay); trang ghi tải "?" cho vùng có ô đường lạ — không phải lỗi.

### Repair xoá món / cắt nước khi thêm khu câu
- Ngày: 19/12/2026
- Chuyện gì xảy ra: Import khu câu (`them-ho-cau-aot.py`) lần 1 báo "14 moved": 10 bụi lau biến mất, 4 cây dời 1 ô; lần 2 trang cắt khúc sông vẽ trên cát.
- Nguyên nhân: gõ sai id (`plant-…` thay vì `greenery-autumn-reed-thicket`) → trang xoá; cây có trait `exclusionRadius 1` (cách cây khác 1 ô) script không kiểm; nước chỉ vẽ được trên ô cỏ.
- Đã sửa thế nào: sửa id, thêm kiểm cây cách cây, sông dừng ở ô cỏ cuối hàng.
- Lần sau tránh bằng cách: lấy id món từ file bản đồ có sẵn hoặc `catalog-*.js`, không gõ tay; kiểm `exclusionRadius` + ô cỏ; sau Import so cả hash đồ lẫn hash ô đất với file.

### Import báo Repair: món cỡ lẻ bị dời nửa ô
- Ngày: 18/12/2026
- Chuyện gì xảy ra: thêm 3 khu AoT bằng script, Import vào petitmaker báo "Repair … 19 moved"; lều Meadow Rest Tent (3×3) bị dời nửa ô, đẩy 7 đoạn rào ra ngoài trại.
- Nguyên nhân: món có trait `halfStep` cỡ lẻ (3×3) trang xếp lệch nửa ô; script chỉ kiểm theo ô nguyên. Còn 12 "moved" khác là 12 ô đất cày (Tilled Soil) trang tự lót dưới cây khoai tây — không dời gì.
- Đã sửa thế nào: `attack-on-titan/them-khu-aot.py` đổi sang lều 2×2.
- Lần sau tránh bằng cách: tránh món cỡ lẻ có `halfStep` (xem `traits` trong `catalog-*.js` của trang); sau Import luôn so từng món với file (id, x, y, tầng) để biết Repair dời gì thật.

### Tải vùng tự ước tính thấp hơn số của trang
- Ngày: 18/12/2026
- Chuyện gì xảy ra: `lam-tram-aot.py` ước tính tải cao nhất 6.575, nhưng bảng Regional load của petitmaker báo E3 = 9.775/10.000 (suýt chạm trần).
- Nguyên nhân: lưới vùng và cách cộng tải trong script chỉ là đoán (chia 13×13, dời gốc), không khớp lưới vùng thật của trang.
- Đã sửa thế nào: không phải sửa (vẫn dưới 10.000); ghi lại 3 vùng gần đầy trong file gợi ý.
- Lần sau tránh bằng cách: sau Import luôn mở nút **Regional load** trên trang, đọc số từng vùng (JS đọc chữ trong hộp thoại) — đừng tin số tự tính.

