# Gợi ý: phố biển Nhật trên đảo Taffeh

Làm ngày 12/12/2026. Thư mục này có:

| File | Là gì |
|---|---|
| `pho-bien-nhat-taffeh.json` | File bản đồ. Mở bằng petitmaker.cc → menu `…` → **Import map** |
| `anh-3d-toan-dao.jpg`, `anh-2d-toan-dao.jpg` | Ảnh chụp bản đồ trên petitmaker |
| `dung-ban-do.js` | Code dựng lại bản đồ: dán vào Console (F12) của petitmaker.cc. Sửa số trong file rồi chạy lại là ra bản mới. Code này ghi đè bản đồ đang mở trong petitmaker |
| `GOI-Y-PHO-BIEN-NHAT.md` | File này |

- Toạ độ đếm theo ô của petitmaker: cột 0–168, hàng 0–139 (hàng tăng dần xuống phía biển, bến tàu ở dưới bên trái).
- "Tầng" ghi ở đây là tầng trong game (Layer trong petitmaker). Mặt đảo gốc là tầng 1.

## Hướng cao thấp

Phía bắc cao, càng xuống biển càng thấp, giống phố biển Kamakura: đồi đền → phố → đường ven biển → bãi cát.

| Khu | Vị trí (cột, hàng) | Tầng |
|---|---|---|
| Đỉnh đồi: sân đền | cột 31–57, hàng 8–24 | 5 |
| Sườn đồi đền | cột 24–68, hàng 8–38 | 4 |
| Dải phía bắc: chân đồi + công viên anh đào | hàng 8–52 | 3 |
| Khối ao cá 8 hồ (đã làm) | cột 98–151, hàng 8–61 | nền tầng 3 (như hướng dẫn) |
| Phố (chợ, nhà, hẻm, sân Nhà hàng xóm) | hàng 53–108 | 2 |
| Đường ven biển, đê, quán cà phê | hàng 109–123 | 1 |

## Các khu

1. **Đền trên đồi** (góc trên trái)
   - Chính điện ở đỉnh. Trong bản đồ là tạm nhà Bamboo Harvest House; thay bằng đồ đền bạn có.
   - Đường lên đền (sandō): lát đá 4 ô, cột 43–46, chạy thẳng từ đỉnh xuống.
   - Mỗi lần đổi tầng có 2 cầu thang đá đặt cạnh nhau.
   - Hai bên đường là đèn đá. Có 2 cổng ở chân đồi và giữa sườn; petitmaker không có torii nên tạm dùng tường cổng đá.
   - Sườn đồi trồng rừng thông Fir và Welcoming Pine. Phía tây có rừng tre. Quanh đền có cây mận.
2. **Công viên anh đào** (giữa đền và ao cá, tầng 3)
   - Rừng hoa anh đào (Hexian Flower Tree).
   - Đường đá ngang ở hàng 45–46 nối đường lên đền với khối ao cá, dọc đường có ghế và đèn.
   - Có cầu thang xuống phố ở cột 88–91.
3. **Suối** (cột 74–75)
   - Chảy từ chân đồi thẳng ra biển. Mỗi lần xuống một tầng thành một bậc thác nhỏ.
   - Chỗ đường đi qua suối cần đặt cầu trong game. Petitmaker không nhận cầu trên suối rộng 2 ô nên bản đồ chưa có.
4. **Phố chợ** (Komachi-dōri, cột 43–46, hàng 54–107)
   - Nối thẳng đường lên đền xuống biển, lát đá cuội.
   - Hai bên là sạp hàng (Food, Bazaar, Thatched, Darkwood Stall), 4 nhà hàng xóm, đèn lồng sắt, máy bán nước, bảng hiệu, dù.
5. **Ga tàu** (cột 19–41, hàng 99–107)
   - Sân lát gạch ngay trên bến tàu, có nhà chờ xe buýt, máy bán nước, hòm thư đỏ, bảng thông tin.
   - Cầu thang xuống lối đi ra bến.
6. **Hẻm phố**
   - Đường nhựa rộng 2 ô kẻ ô bàn cờ (hàng 72–73, 96–97; cột 28–29, 112–113, 138–139), dọc hẻm có đèn đường.
   - Nhà hàng xóm và vườn nhỏ (mận, đào, bụi hoa) nằm giữa các hẻm.
7. **Ven biển** (Shichirigahama)
   - Đường nhựa ven biển ở hàng 110–112.
   - Đê kè đá thấp ở hàng 114, có chỗ hở để xuống biển.
   - Lối dạo sóng biển ở hàng 115–116.
   - Phía tây trồng hàng thông ven biển, có ghế đá.
   - Phía đông có 3 sàn gỗ quán cà phê (bàn, ghế, dù, đèn) nhìn ra biển và nhà Wavesong làm quán.
   - Trên bãi cát có thuyền, dù, lửa trại.

## Lưu ý

- **Nền:** bản đồ làm trên nền phẳng. Đảo thật của bạn nếu còn núi, sông gốc thì phải san phẳng trước, hoặc nắn lại cho hợp.
- **Ao cá 8 hồ:**
  - Vẽ lại theo hướng dẫn, đặt sát góc trên phải: cột 98–151, hàng 8–61.
  - Bạn so với đảo thật. Lệch thì kéo cả khối bằng Blueprint.
  - Hoa và đường chữ thập trong khối là bản gần đúng.
- **Tải theo khu:**
  - Rừng trên đồi đã được tỉa cho khỏi vượt giới hạn tải.
  - Mỗi lần thêm đồ, xem số tải của khu đó (nút "Regional load"), đừng để quá 10.000.
- **Bản này chỉ là gợi ý:** cứ dời nhà, đổi đồ theo ý bạn.
