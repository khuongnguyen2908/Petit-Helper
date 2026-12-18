# Gợi ý đảo Taffeh: toà thành 3 vòng tường (ý từ Attack on Titan)

Bản 3, làm ngày 16/12/2026 trên petitmaker.cc (bản 2.4).
Đây chỉ là bản phác. Nó lấy ý bố cục 3 vòng tường, không chép hình hay chi tiết của phim.

Ý chính:
- Vùng giữa tường Maria và tường Rose đã bị titan chiếm, nên chỉ có rừng.
- Dân sống trong tường Rose.
- Kinh đô nằm trong tường Sina.

| File | Là gì |
|---|---|
| `toa-thanh-3-vong-tuong-taffeh.json` | File bản đồ. Mở bằng petitmaker.cc → menu `…` → **Import map** |
| `anh-2d-toan-dao.jpg` | Ảnh nhìn từ trên xuống, cả đảo |
| `anh-3d-can-kinh-do.jpg` | Ảnh 3D cận cảnh kinh đô, vòng Rose và doanh trại |
| `dung-ban-do-aot.js` | Code dựng lại bản đồ, xem cách dùng ngay dưới bảng |
| `HUONG-DAN-XAY-TRONG-GAME.md` | **Hướng dẫn xây từng bước trong game**, có toạ độ từng mốc |
| `ban-ve-0-toan-canh.png` → `ban-ve-4-dong-nam.png` | Bản vẽ ghi số tầng từng ô (toàn cảnh + 4 góc) |
| `ve-ban-ve-xay.py` | Code vẽ lại các bản vẽ từ file bản đồ |
| `HUONG-DAN-XAY-TRONG-GAME.pdf` | Bản PDF của hướng dẫn xây (10 trang, có bản vẽ) |
| `toa-thanh-ban-dang-lam-17-12.json` | **Bản đang làm dở** trên petitmaker (17/12): bản 3 + nét vẽ thêm của người dùng |
| `toa-thanh-ban-dang-lam-18-12.json` | Bản 18/12: bản 17/12 + 3 khu AoT (trại Trinh sát, khu ăn Sasha, hầm nhà Eren) |
| `toa-thanh-ban-tram-18-12.json` | **Bản đang làm mới nhất** (18/12 tối): bản trên làm trầm, giống bối cảnh AoT hơn (đồ gỗ/sắt/đá, rừng thông, làng đổ, cổng vòm) |
| `lam-tram-aot.py` | Code làm trầm cả đảo (chạy trên máy) |
| `anh-3d-ban-tram-18-12.jpg`, `anh-3d-ban-tram-gan-18-12.jpg` | Ảnh 3D bản trầm chụp trên petitmaker (toàn đảo + gần) |
| `them-khu-aot.py` | Code thêm 3 khu AoT vào bản đang làm (chạy trên máy, không cần trình duyệt) |
| `ban-ve-5-khu-aot.png`, `ve-ban-ve-khu-aot.py` | Bản vẽ cận 3 khu AoT + 1 làng đổ mẫu (tên từng món trong ô) + code vẽ |
| `cong-cu/` | Công cụ phụ: chạy thử script không cần trình duyệt, nhận file xuất, in PDF (xem mục Làm tiếp) |

Cách dùng `dung-ban-do-aot.js`:
- Dán vào Console (F12) của petitmaker.cc.
- Muốn đổi thì sửa số trong `WALLS` rồi chạy lại. Các số gồm: bán kính, độ cao, độ dày, độ dài quận.
- Code này ghi đè bản đồ đang mở.

## Bố cục

Tâm thành đặt ở Nhà hàng xóm (giữa đảo). Các vòng tường hơi dẹt và lệch về phía bắc, vì phía bắc đảo còn nhiều đất.

Mỗi vòng tường có 4 cổng (bắc, nam, đông, tây). Ở mỗi cổng có một **quận lồi ra ngoài**:
- Quận có hình chữ nhật đầu tròn.
- Quận có tường bao riêng, cao tầng 4.
- Cả đảo có 12 quận.

Đi từ trong ra ngoài:

| Khu | Tầng (game) | Có gì |
|---|---|---|
| Kinh đô trong tường Sina | nền tầng 2 | Sân Nhà hàng xóm, 4 nhà (My House, Pine, Peach, Orchard), vườn hoa, cây cắt tỉa, cây mận, đèn đường, 2 giếng. Có 4 cầu thang xuống, ở 4 cổng |
| Tường Sina + 4 quận | sống tường tầng 7 | Dày 4 ô, dạng bậc thang. Có **đèn đá trên đỉnh tường**. Quận lát đá, có sạp chợ và đèn |
| Trong tường Rose (vùng dân sống) | tầng 1 | 8 nhà (Forest, Plush, Boat, Fluorite, Sunset, Starbay, Bamboo, Wave), **doanh trại**, ruộng nhỏ, cối xay gió, cây xanh và cây hoa (táo, đào hồng, mận, xoài), hoa, hàng rào |
| Tường Rose + 4 quận | sống tường tầng 5 | Dày 3 ô. Có **đèn đá trên đỉnh tường**. Quận lát đá, có sạp chợ và đèn |
| Giữa Rose và Maria (**vùng titan chiếm**) | tầng 1 | Rừng màu sẫm và đỏ vàng: thông, huyết rồng, bạch quả, lau sậy mùa thu, đá rêu. **Không có nhà**. Có 2 lối lên đỉnh tường Maria |
| Tường Maria + 4 quận | sống tường tầng 4 | Dày 2 ô, dựng thẳng. Quận là phế tích: đường cỏ mọc, đá rêu, mảnh tường đổ, cây mọc lại. **Cổng nam bị phá** |
| Ngoài tường | tầng 1 | Rừng thông xanh, 4 hồ nhỏ ở 4 góc đảo |

### Các chi tiết mới của bản 3

- **Tường Rose thấp xuống tầng 5** và mỏng còn 3 ô, nên vòng dân sống rộng hơn.
- **Cổng nam tường Maria bị phá.**
  - Tường thủng một đoạn rộng 11 ô.
  - Chỗ thủng còn gò đá vụn, đá rêu, mảnh tường đá đổ, lau sậy.
- **Lối lên đỉnh tường Maria**, ở phía trong cổng bắc và phía trong cổng tây.
  - Mỗi lối có 2 bậc đất (tầng 3 và tầng 2) và 3 cầu thang rêu, mỗi cầu thang lên 1 tầng.
  - Đứng trên tường nhìn ra rừng titan.
- **Doanh trại** ở góc tây bắc vòng Rose.
  - Bãi đất có rào, 2 lều, 3 hình nhân tập võ, giá vũ khí, lửa trại, thùng đồ.
- **Đèn đá** dọc đỉnh tường Rose và Sina: 33 cây, cách nhau khoảng 8 ô.
- **Phân màu cây theo vùng.**
  - Vùng titan: cây sẫm và lá đỏ vàng, trông hoang.
  - Trong Rose: cây xanh tươi và cây hoa hồng.
  - Ngoài tường: rừng thông xanh.

## Luật núi của game (petitmaker kiểm, game chắc cũng vậy)

- Ô đất cao **tầng 5 trở lên** (độ cao ≥ 4) cần **cả 8 ô xung quanh** cao ít nhất bằng nó trừ 3.
  - Nói cách khác: cứ 3 tầng phải lùi vào 1 ô.
  - Tường **tầng 4** (Maria) dựng thẳng đứng được, dày 2 ô là đủ.
  - Tường cao hơn phải làm bậc thang: mặt ngoài chỉ cao tầng 4, sống tường ở giữa mới cao hơn. Rose (tầng 5) dày 3 ô, Sina (tầng 7) dày 4 ô.
- Món nào cũng cần **nền phẳng rộng hơn chính nó 1 ô** về bên phải và phía dưới.
  - Lý do: lưới đồ lệch nửa ô so với lưới đất.
  - Món đặt sát chân tường sẽ bị petitmaker dời đi.
- **Cầu thang** cần một bậc đất cao đúng 1 tầng.
  - Chân cầu thang phủ 1 ô của tầng trên, 2 ô còn lại nằm ở tầng dưới.
  - Đỉnh tường chỗ đầu cầu thang phải phẳng, rộng hơn cầu thang.
- Nhà còn phải cách mọi món khác 1 ô. Mỗi loại nhà chỉ đặt được **1 cái**. Đảo có 12 loại nhà.

## Kết quả kiểm trên petitmaker

- 2632 món, đủ 12 nhà.
- Có 4 cầu thang ở kinh đô và 6 cầu thang rêu ở lối lên tường.
- Tải mỗi khu cao nhất khoảng 7.700/10.000.
- Khi mở bản đồ, petitmaker dời nhẹ 14 món cho khớp luật, không bỏ món nào:
  - 9 nhà, mỗi nhà dời 1 ô.
  - 5 cây và đá.
  - Cả 6 cầu thang rêu giữ đúng chỗ.

## Còn thiếu / cần làm trong game

- Lối lên tường **chỉ có ở cổng bắc và cổng tây**.
  - Phía nam và phía đông, khoảng đất giữa hai vòng tường quá hẹp để đắp bậc.
  - Cầu thang đi xuống về hướng bắc hoặc hướng tây bị petitmaker dời chỗ. Tôi chưa rõ lý do, nên chưa dùng kiểu này.
- Chưa có lối lên tường Rose và tường Sina, vì hai tường này làm bậc thang và cao hơn.
- **Chưa thử** Import file này trên trình duyệt của bạn.
- **Chưa thử trong game thật.**

## Làm tiếp (lưu ngày 17/12/2026)

**Bản đang làm dở:** `toa-thanh-ban-dang-lam-17-12.json` (2712 món, lưu lại 17/12 lúc 14:02).
- Giống hệt bản 3 về địa hình.
- Người dùng vẽ thêm: 1 đường Seaside Wave Path chéo trên tường phía tây nam (tầng 4, ô 35,85 → 59,110),
  1 cụm Seaside Wave + Tilled Soil cạnh nhà Pine (ô 70–76, 84–90),
  và 42 ô Seaside Wave Path ở nửa phía bắc (ô x 35–95, y 14–62).
- Mất so với bản 3 (bị nét vẽ đè): 1 Gardenia Bush, 1 hoa, 11 cây (6 Dragonblood, 2 Baobab, 3 Ginkgo).
- File xuất có kèm lịch sử bước vẽ (Undo được sau khi Import).
- Máy cũ: bản này còn trong bộ nhớ petitmaker (trình duyệt của Claude), mở trang là bấm **Resume session**.
- **Máy khác** (hoặc bộ nhớ trình duyệt mất): `git pull` → petitmaker → menu `…` → **Import map** → chọn file này.
- Hướng dẫn xây và bản vẽ vẫn theo **bản 3**, chưa tính các nét vẽ thêm.

**Công cụ trong `cong-cu/`:**
- `thu-ban-do.mjs` — chạy `dung-ban-do-aot.js` trên máy, không cần trình duyệt:
  `node cong-cu/thu-ban-do.mjs dung-ban-do-aot.js <thư mục code petitmaker> [file ra.json]`.
  Cần code của trang petitmaker (các file `catalog-*.js`, `ActionButton-*.js` trong `assets/` của trang); bản tải lần trước nằm ở thư mục tạm, có thể đã mất → tải lại phải hỏi người dùng.
- `tafa-shape.json` — hình đảo Taffeh (0 biển, 1/4 cát, 2 cỏ), dùng cho `ve-ban-ve-xay.py`.
- `nhan-file.mjs` — máy nhận file xuất từ petitmaker: `node cong-cu/nhan-file.mjs <thư mục đích>`, rồi trên petitmaker chuyển trang tới `http://127.0.0.1:5299/#<tên>|<gzip base64>`.
  Lấy file: nút **Save and share** (mũi tên lên) → Export → chờ 7 giây → "I understand. Export"; bắt Blob bằng cách bọc `URL.createObjectURL`
  (trang chặn `fetch` link blob, khung trình duyệt chặn POST thẳng về 127.0.0.1 — chỉ cách chuyển trang là qua được).
- `md-sang-pdf.py` — in hướng dẫn ra PDF:
  `python -I cong-cu/md-sang-pdf.py HUONG-DAN-XAY-TRONG-GAME.md . ra.html`, rồi Edge headless `--print-to-pdf`.

## Làm tiếp (lưu ngày 18/12/2026)

**Bản đang làm mới nhất:** `toa-thanh-ban-tram-18-12.json` (2910 món). Mở: petitmaker → menu `…` → **Import map**.

### Bản trầm (tối 18/12) — giống bối cảnh AoT hơn
Làm từ `toa-thanh-ban-dang-lam-18-12.json` bằng `python -I lam-tram-aot.py <vào> <ra>`. Người dùng chốt: cả đảo, mức mạnh.
- **Thay đồ (giữ chỗ cũ):** rào sao vàng + rào bông lúa → Rustic Wooden Fence (61); đèn chùa + đèn sao → Laneway Iron Lantern (35); lều sao → Golden Savanna Tent; bàn/ghế/thùng sao → Woodland Desk, Laneway Iron Chair, Wooden Trash Can; lửa trại sao → Campfire Fish Rack; trụ sở tím → Wooden Dummy; giếng hướng dương → giếng đá; quầy Bazaar → quầy gỗ sẫm. Khu Sasha: biển đèn Good Eats + xe hội chợ → xe kéo gỗ + bảng gỗ chữ A.
- **Cây, hoa:** bỏ 39 hoa màu trong thành, giữ ít hoa trắng; vùng titan + ngoài tường bỏ hết hoa (1/3 đổi thành lau sậy). Đào → thông; Ginkgo vàng → Fir / Dragonblood; cây ăn quả ở vùng titan → Fir. Cây cắt tỉa, chậu phố → bỏ, giữ 6 chậu đen.
- **Đường:** Square Brick → Park Stone (317 ô); Seaside Wave trên đỉnh tường Maria → Park Stone (63 ô, lối tuần tra). 23 ô Seaside Wave cạnh nhà Pine giữ làm mương nước.
- **Cổng vòm đá** (Stone Garden Square Gate Wall) ở 8 quận tường Rose + Sina — toạ độ ghi ở bản vẽ 5, Khu 4.
- **Làng đổ nát:** 12 nền nhà 4×3…5×4 ở vùng titan (tường đá đứt quãng, đá rêu, nền Overgrown Dirt, cửa phía nam, 1 món bỏ lại), 2 xe kéo bỏ lại, nối nhau bằng lối Overgrown Dirt. Bỏ 66 cây chỗ đặt.
- Import: **không báo Repair**, so từng món khớp 100%. Tải vùng (bảng Regional load của trang): cao nhất E3 = 9.775, C9 = 9.525, E5 = 9.100 → 3 vùng này gần đầy, đừng thêm đồ.
- Không đổi được: kiểu vẽ dễ thương, màu cỏ, màu nhà; game không có titan, pháo, thiết bị cơ động.
- Hướng dẫn xây (MD/PDF, bản vẽ 0–4) **chưa** tính bản trầm.

### Bản 18/12 (3 khu AoT)
- Là bản 17/12 + 3 khu AoT, đều ở **vùng titan** (giữa Rose và Maria), vì 4 góc vòng Rose đã kín nhà:
  - **Trại Trinh sát** — đông bắc, ô (31…44, −29…−20): rào sao vàng 12×7, lều chỉ huy + 2 lều, trụ sở, kính viễn vọng, bàn ghế, lửa trại, xe, thùng, giá vũ khí, balo; cổng bắc 3 ô có 2 đèn.
  - **Khu ăn của Sasha** — tây bắc, ô (−26…−16, −25…−19): 2 bếp, nướng cá, xe đồ ăn, biển Good Eats, 2 bàn dài + 4 ghế băng, ruộng khoai tây 4×3, bù nhìn.
  - **Hầm nhà Eren** — đông nam, ô (19…32, 40…50): viền đất tầng 2 (8×5) bao hố tầng 1, lối vào 2 ô phía bắc; trong hầm có sách, bàn, đèn; quanh nền có mảnh tường đổ, đá rêu.
- Bỏ 45 cây chỗ đặt khu.
- Mặt titan và đồi cây (Eren & Mikasa) người dùng **tự làm trong game** (ngoài tường tây và tây nam ngoài Maria), không có trong file này.
- Import thì trang báo "Repair … 12 moved": đó chỉ là 12 ô đất cày (Tilled Soil) trang tự lót dưới 12 cây khoai tây, không món nào bị dời.
- Bài học: lều Meadow Rest Tent (3×3) bị trang dời nửa ô khi Import → đè rào; đã đổi sang lều 2×2.
- Chạy lại: `python -I them-khu-aot.py toa-thanh-ban-dang-lam-17-12.json <file ra.json>`; vẽ lại: `python -I ve-ban-ve-khu-aot.py <file bản đồ> ban-ve-5-khu-aot.png`.
- Hướng dẫn xây (MD/PDF, bản vẽ 0–4) **chưa** tính 3 khu này; xem `ban-ve-5-khu-aot.png`.
