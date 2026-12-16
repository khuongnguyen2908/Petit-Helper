# Hướng dẫn xây toà thành 3 vòng tường trong game (đảo Taffeh)

Dựa trên bản 3 của bản đồ petitmaker (16/12/2026).
Bản đồ đã kiểm luật trên petitmaker, **chưa thử xây trong game thật**. Nếu game chặn chỗ nào, chụp màn hình gửi tôi.

## 0. Chuẩn bị

### Điểm mốc và cách đếm ô

- **Ô mốc (0, 0) = ô ở góc tây bắc (trên-trái) của sân Nhà hàng xóm.**
  - Sân Nhà hàng xóm rộng 20 ô ngang (cột 0 → 19), dài 27 ô dọc (hàng 0 → 26).
  - Nếu trong game bạn đếm ra kích thước sân khác, báo tôi để chỉnh lại số.
- **Cột:** đi về phía đông là số dương (1, 2, 3…), đi về phía tây là số âm (−1, −2…).
- **Hàng:** đi về phía nam là số dương, đi về phía bắc là số âm.
- Ví dụ: ô (−25, −3) nghĩa là từ ô mốc đi sang tây 25 ô, lên bắc 3 ô.
- **Tầng:** tầng 1 = mặt đất bình thường. Sân Nhà hàng xóm sẵn ở tầng 2.

### Hai trục chính (dùng để canh mọi thứ)

- **Trục bắc–nam:** cột 8, 9, 10 (rộng 3 ô).
- **Trục đông–tây:** hàng 11, 12, 13 (rộng 3 ô).
- Hai trục cắt nhau ở ô **(9, 12)**, gần giữa sân. Đó là **tâm thành**.
- Cả 12 cổng đều nằm trên hai trục này. Ô trên trục luôn để trống (tầng 1, hoặc tầng 2 trong kinh đô).
- Mẹo: lát đường tạm dọc hai trục trước khi đắp đất, để đếm ô cho dễ.

### Bản vẽ

| Hình | Dùng cho |
|---|---|
| `ban-ve-0-toan-canh.png` | Nhìn tổng thể, màu = tầng |
| `ban-ve-1-tay-bac.png` | Góc tây bắc, **có ghi số tầng từng ô** |
| `ban-ve-2-dong-bac.png` | Góc đông bắc, có số tầng |
| `ban-ve-3-tay-nam.png` | Góc tây nam, có số tầng |
| `ban-ve-4-dong-nam.png` | Góc đông nam, có số tầng |

![Bản vẽ toàn cảnh](ban-ve-0-toan-canh.png)

Cách đọc bản vẽ:
- Số trong ô = tầng cần đắp tới. Ô trống = để nguyên mặt đất.
- Ô xám nhạt là đường đi.
- Khối nâu là nhà. Khối xám đậm là cầu thang: mũi tên chỉ hướng đi xuống, số là tầng ở đầu trên.
- Chấm vàng là đèn đá.
- Vạch đậm cách nhau 5 ô; số ở mép hình là toạ độ cột / hàng.

Mẹo:
- Mở file `toa-thanh-3-vong-tuong-taffeh.json` trên petitmaker.cc (menu `…` → Import map) để xem 3D song song khi xây.
- Nút **Layers** trên petitmaker cho xem từng tầng một.

### Lượng đất cần đắp (số ô)

| Tầng | Số ô | Ở đâu |
|---|---|---|
| 2 | khoảng 1.500 | Nền kinh đô, nền 4 quận Sina (gồm cả sân Nhà hàng xóm có sẵn), gò đá ở cổng vỡ |
| 3 | 32 | Bậc đất ở 2 lối lên tường Maria |
| 4 | khoảng 1.750 | Tường Maria, mặt ngoài tường Rose và Sina, tường bao 12 quận |
| 5 | khoảng 290 | Sống tường Rose, bậc giữa của tường Sina |
| 7 | khoảng 160 | Sống tường Sina |

## Luật đắp núi phải nhớ

- Ô **tầng 5 trở lên** cần cả 8 ô quanh nó cao ít nhất (tầng của nó − 3).
  - Ô tầng 5 thì 8 ô quanh phải ≥ tầng 2.
  - Ô tầng 7 thì 8 ô quanh phải ≥ tầng 4.
- Nghĩa là: **luôn đắp lớp ngoài (tầng 4) trước, rồi mới đắp phần giữa lên cao.**
- Tầng 4 trở xuống thì dựng thẳng được, không cần lùi.

## Bước 1 — Kinh đô (trong tường Sina)

Bản vẽ 1–4, vùng số **2** quanh sân.

1. Đắp toàn bộ vùng trong tường Sina lên **tầng 2**, cho bằng mặt sân Nhà hàng xóm.
   - Vùng này gần tròn, mép trong của tường cách tâm khoảng 16 ô.
   - Theo cột −3: nền tầng 2 kéo từ hàng −4 xuống hàng 27.
   - Theo hàng 0: nền tầng 2 kéo từ cột −7 sang cột 24.
2. Đắp luôn nền **4 quận Sina** lên tầng 2 (4 phần lồi ra ở 4 cổng, nối với nền kinh đô).
   - Theo trục bắc–nam: nền tầng 2 kéo từ hàng −18 xuống hàng 41.

## Bước 2 — Tường Sina (tầng 7)

Bản vẽ 1–4, vòng màu xanh dương / đỏ / cam sát kinh đô.

1. Đắp **vòng ngoài tầng 4** trước. Dày 1–2 ô.
2. Đắp **bậc tầng 5** ở mép phía trong. Dày 1–2 ô.
3. Đắp **sống tầng 7** ở giữa. Dày 1–2 ô.
   - Ví dụ theo cột −3, đi từ trong ra phía bắc: hàng −5, −6 tầng 5; hàng −7 tầng 7; hàng −8, −9 tầng 4.
   - Theo hàng 0, phía tây: cột −8, −9 tầng 5; cột −10 tầng 7; cột −11, −12 tầng 4.
4. **Chừa 4 cổng** rộng 3 ô ở hai trục. Ô cổng là tầng 2.
5. **Tường bao 4 quận Sina:** cao tầng 4, dày 2 ô. Bao quanh 3 phía của mỗi quận, chừa lối 3 ô ở đầu quận.

## Bước 3 — Tường Rose (tầng 5)

Vòng thứ hai, màu cam có đốm đỏ.

1. Tường dày 3 ô: 2 mép tầng 4, ô giữa tầng 5.
   - Chỗ tường cong gắt, ô giữa chỉ được tầng 4. Bản vẽ đã ghi đúng từng ô.
   - Theo cột −3: tường ở hàng −22 → −24 (phía bắc) và hàng 41 → 43 (phía nam).
   - Theo hàng 0: cột −30 → −32 (phía tây) và cột 47 → 49 (phía đông).
2. **Chừa 4 cổng** 3 ô ở hai trục.
3. **4 quận Rose:** nền tầng 1. Tường bao cao tầng 4, dày 2 ô.

## Bước 4 — Tường Maria (tầng 4)

Vòng ngoài cùng, chỉ toàn số 4.

1. Tường dày 2 ô, cao tầng 4, dựng thẳng.
   - Theo cột −3: hàng −40, −41 (phía bắc) và hàng 51, 52 (phía nam).
   - Theo hàng 0: cột −44, −45 (phía tây) và cột 61, 62 (phía đông).
2. **Chừa 4 cổng** 3 ô ở hai trục.
3. **4 quận Maria:** nền tầng 1, tường bao tầng 4 dày 2 ô.
4. **Cổng nam bị phá:**
   - Đừng đắp tường Maria ở phía nam, đoạn từ **cột 4 đến cột 14**.
   - Đầu ngoài cùng của quận nam cũng bỏ trống ở đoạn đó.
   - Rải vài ô gò đá **tầng 2** lộn xộn trong chỗ thủng (bản vẽ 3 và 4, hàng 51 → 62).

## Bước 5 — Cầu thang

Dùng **Retro Block Stone Steps** cho kinh đô, **Mossy Stone Slope** cho tường Maria.
Mỗi cầu thang lên được 1 tầng. Chân cầu thang phủ 1 ô tầng trên + 2 ô tầng dưới.

**4 cầu thang ra khỏi kinh đô** (ở đầu ngoài 4 quận Sina, đi từ tầng 2 xuống tầng 1):

| Cổng | Ô góc trên-trái | Đi xuống về |
|---|---|---|
| Bắc | (8, −21) | bắc |
| Nam | (8, 41) | nam |
| Đông | (38, 11) | đông |
| Tây | (−24, 11) | tây |

**2 lối lên đỉnh tường Maria** (đứng trên tường nhìn ra rừng titan):

- **Lối bắc**, phía trong cổng bắc, ở cột −3 và −2:
  1. Đỉnh tường hàng −40 phải phẳng tầng 4 ở cột −4 → −1.
  2. Đắp bậc đất **tầng 3**: cột −4 → −1, hàng −39 → −36.
  3. Đắp bậc đất **tầng 2**: cột −4 → −1, hàng −35 → −32.
  4. Đặt 3 cầu thang đi xuống về hướng nam, góc trên-trái ở **(−3, −40)**, **(−3, −36)**, **(−3, −32)**.
- **Lối tây**, phía trong cổng tây, ở hàng −3 và −2:
  1. Đỉnh tường cột −43 phải phẳng tầng 4 ở hàng −4 → −1.
  2. Đắp bậc **tầng 3**: cột −42 → −39, hàng −4 → −1.
  3. Đắp bậc **tầng 2**: cột −38 → −35, cùng các hàng đó.
  4. Đặt 3 cầu thang đi xuống về hướng đông, góc trên-trái ở **(−43, −3)**, **(−39, −3)**, **(−35, −3)**.

## Bước 6 — Đường đi

- **Kinh đô:** Square Brick Path dọc 2 trục, và 2 dải viền quanh sân (cột −2, −1 và 21, 22; hàng −2, −1 và 28, 29).
- **Trong vòng Rose và quận Sina, quận Rose:** Cobblestone Path dọc 2 trục và lát kín quận.
- **Vùng titan và quận Maria:** Overgrown Dirt Path (đường đất cỏ mọc), lát lỗ chỗ cho giống bỏ hoang.

## Bước 7 — 12 nhà

Toạ độ là ô góc trên-trái của nhà. Lệch 1 ô cũng không sao, miễn nền phẳng và cách món khác 1 ô.

Tên trên bản vẽ là tên ngắn; cột "Tên trong game" là tên đầy đủ (kèm tên cư dân).

| Trên bản vẽ | Tên trong game | Ô góc trên-trái | Khu |
|---|---|---|---|
| My House | Cozy Villa (nhà của bạn, 5 × 5 ô) | (−6, 1) | Kinh đô, cạnh tây sân |
| Pine | Timeless Pine House (Heyu) | (−7, 16) | Kinh đô |
| Peach | Peach Tassel House (Manna) | (21, 3) | Kinh đô, cạnh đông sân |
| Orchard | Orchard Sprout House (Tika) | (21, 14) | Kinh đô |
| Forest | Bugsong House (Isaki) | (−25, −3) | Vòng Rose, phía tây |
| Plush | Fluffnest House (Medowlyn) | (−23, 22) | Vòng Rose, tây nam |
| Boat | Yakraft House (Dorjelang) | (40, −2) | Vòng Rose, phía đông |
| Fluorite | Fluorite Wilds House (Rebella) | (37, 19) | Vòng Rose, đông nam |
| Sunset | Savanna Sunset House (Msafiri) | (−7, −19) | Vòng Rose, phía bắc |
| Starbay | Starhaven House (Harpeno) | (23, −18) | Vòng Rose, phía bắc |
| Wave | Wavesong House (Nerina) | (27, 28) | Vòng Rose, phía nam |
| Bamboo | Bamboo Harvest House (Yunguo) | (−13, 29) | Vòng Rose, phía nam |

Nhà cư dân rộng 4 × 5 ô.

Vùng titan (giữa Rose và Maria) **không đặt nhà**.

## Bước 8 — Doanh trại (vòng Rose, góc tây bắc)

- Khu rào **10 × 7 ô**: cột −21 → −12, hàng −11 → −5.
- Rào: **Rustic Wooden Fence** quanh 4 cạnh. Chừa lối 2 ô ở giữa cạnh nam.
- Bên trong lát **Rustic Dirt Path**, rồi đặt:
  - **Radiant Star Tent** ở (−20, −10), **Golden Savanna Tent** ở (−17, −10).
  - **Master's Weapon Rack** ở (−14, −10), **Radiant Star Camp Crate** ở (−13, −9).
  - 3 **Peach Grove Master Wooden Dummy** ở (−20, −7), (−18, −7), (−16, −7).
  - **Wildwood Bonfire** ở (−14, −7).

## Bước 9 — Trang trí theo vùng

**Kinh đô (Sina):**
- 2 giếng: Leisurely Pause Octagonal Well ở (3, −5), Sunflower Well ở (15, −5).
- 2 Laneway Streetlamp ở góc sân.
- Vườn hoa: Pink Mooncycle Rose, White Lily, Yellow Dwarf Dahlia, White Bellflower, Gardenia Bush.
- Verdant Guardian Topiary và Plum Tree.

**Đỉnh tường Rose và Sina:**
- 33 **Stone Garden Pagoda Lantern**, cách nhau khoảng 8 ô. Vị trí là các chấm vàng trên bản vẽ.
- Chỗ đặt đèn phải phẳng 2 × 2 ô cùng tầng.

**Quận Sina và quận Rose (phố chợ):**
- Lát Cobblestone.
- Food Stall, Bazaar Stall, Holiday Darkwood Stall, Harvest Cart, Grainharvester's Wheat Barrel.
- Laneway Iron Lantern.

**Vòng Rose (dân sống):**
- Cây xanh và cây hoa xen nhau: Apple, Hexian Flower Tree (đào hồng), Plum, Mango.
- 4 ruộng nhỏ: Tilled Soil Path 6 × 3 ô, rào Grainharvester's Golden Stalk Fence ở cạnh trên, thêm Grainharvester's Haystacks hoặc Farm Scarecrow.
- 4 Wheatfield Windmill.
- Thêm Azalea Bush, White Daisy, Rustic Wooden Fence, Street Potted Plant, Grainharvester's Wheat Barrel.

**Vùng titan (giữa Rose và Maria):**
- Rừng dày, tông sẫm và đỏ vàng: Fir, Dragon Blood Tree, Ginkgo, Autumn Reed Thicket, Baobab Tree.
- Rải Stone Garden Mossy Rock.
- Không nhà, không đèn.

**Quận Maria và cổng vỡ (phế tích):**
- Overgrown Dirt lỗ chỗ.
- Stone Garden Mossy Rock, Stone Garden Basic Wall (mảnh tường đổ), Stone Garden Rockery, Autumn Reed Thicket.
- Vài cây Fir, Dragon Blood mọc lại.

**Ngoài tường Maria:**
- Rừng thông xanh: Fir, Welcoming Pine, Baobab Tree.
- 4 hồ nhỏ ở 4 góc đảo.

## Kiểm lại sau khi xây

- Tải mỗi khu không quá 10.000. Bản petitmaker cao nhất khoảng 7.700.
- Nếu game không cho đắp một ô tầng 5 hoặc tầng 7: xem 8 ô quanh nó đã đủ cao chưa (luật ở trên).
- Nếu game không cho đặt cầu thang: kiểm ô tầng trên phải cao hơn đúng 1 tầng, và phẳng rộng hơn cầu thang 1 ô mỗi bên.
