# Sinh hướng dẫn lát icon Trinh sát đoàn từng hàng (số ô từng chỗ) + bản vẽ lưới đánh số, lấy thẳng từ file bản đồ.
# Chạy: python -I cong-cu/huong-dan-icon.py toa-thanh-ban-icon-19-12.json HUONG-DAN-ICON-TRINH-SAT.md ban-ve-6-icon-trinh-sat.png
import json, sys
from collections import Counter
from PIL import Image, ImageDraw, ImageFont

src, out_md, out_png = sys.argv[1], sys.argv[2], sys.argv[3]
j = json.load(open(src, encoding='utf-8'))
# màu: chữ viết tắt, tên Việt, tên đường, màu vẽ (trung bình ảnh vân đường của petitmaker)
KIND = {
    'path-urban-asphalt':        ('Đ', 'xám đậm', 'Urban Asphalt Path', (106, 105, 111), 'white'),
    'path-blue-board':           ('X', 'xanh', 'Blue Board Path', (110, 145, 200), 'white'),
    'path-classic-mosaic-brick': ('T', 'trắng', 'Classic Mosaic Brick Path', (235, 232, 224), 'black'),
    'path-cobblestone':          ('N', 'xám nhạt', 'Cobblestone Path', (178, 178, 166), 'black'),
}
BY = {v[0]: v for v in KIND.values()}
tiles = {(o['x'], o['y']): KIND[o['catalogId']][0] for o in j['objects']
         if o['id'].startswith('aot7-') and o['catalogId'] in KIND}
xs = [x for x, _ in tiles]; ys = [y for _, y in tiles]
X0, Y0, X1, Y1 = min(xs), min(ys), max(xs), max(ys)
NC, NR = X1 - X0 + 1, Y1 - Y0 + 1
# toạ độ theo hướng dẫn xây: ô mốc (0,0) = góc tây bắc sân Nhà hàng xóm = ô bản đồ (79, 64); tâm thành (9,12) = (88, 76)
GX, GY = X0 - 79, Y0 - 64
cell = lambda c, r: tiles.get((X0 + c - 1, Y0 + r - 1), '.')     # cột c, hàng r tính từ 1
tot = Counter(tiles.values())

def runs(r):
    res, c = [], 1
    while c <= NC:
        k = cell(c, r); s = c
        while c + 1 <= NC and cell(c + 1, r) == k: c += 1
        res.append((s, c, k)); c += 1
    return res

assert all(sum(e - s + 1 for s, e, _ in runs(r)) == NC for r in range(1, NR + 1))
assert sum(tot.values()) == len(tiles)
L = []
L.append('# Hướng dẫn lát icon đôi cánh Trinh sát đoàn — số ô từng chỗ')
L.append('')
L.append('Icon ở góc đông bắc đảo, ngoài tường Maria, ngay trên trại Trinh sát. Làm theo bản `toa-thanh-ban-icon-19-12.json`.')
L.append('Icon chia theo logo bạn gửi: cánh xanh bên trái, cánh trắng bên phải đè lên, khiên có chữ thập, 2 cánh bắt chéo dưới đáy.')
L.append('')
L.append('## Cần chuẩn bị')
L.append('')
L.append('| Chữ | Màu | Đường trong game | Số ô |')
L.append('|---|---|---|---|')
for k in 'ĐXTN':
    v = BY[k]; L.append('| **%s** | %s | %s | %d |' % (k, v[1], v[2], tot[k]))
L.append('| | | **Tổng** | **%d** |' % sum(tot.values()))
L.append('')
L.append('Ô có dấu `.` là để trống (cỏ).')
L.append('')
L.append('## Chỗ đặt')
L.append('')
L.append('- Icon rộng **%d cột**, cao **%d hàng**. Hàng 1 ở phía bắc (đầu khiên quay về phía bắc).' % (NC, NR))
L.append('- Cách đếm ô giống `HUONG-DAN-XAY-TRONG-GAME.md`: ô mốc (0, 0) = góc tây bắc sân Nhà hàng xóm, tâm thành (9, 12).')
L.append('- Ô cột 1, hàng 1 của icon = ô **(%d, %d)**: từ ô mốc đi sang đông **%d ô**, lên bắc **%d ô**.' % (GX, GY, GX, -GY))
top = min(r for r in range(1, NR + 1) if cell(1, r) != '.')          # hàng viền trên của khiên
L.append('- Ô lát đầu tiên dễ tìm nhất: **góc trên-trái của viền khiên** = cột 1, hàng %d = ô (%d, %d).' % (top, GX, GY + top - 1))
L.append('- Mốc nhìn bằng mắt:')
L.append('  - Hàng 1 (ngọn 2 cánh) nằm ở hàng cỏ đầu tiên, sát mép cát phía bắc.')
L.append('  - Cột %d (mép phải) cách mép cát phía đông 0–2 ô (nửa dưới sát cát).' % NC)
L.append('  - Góc dưới-trái của khiên gần chân tường Maria; trại Trinh sát nằm phía tây nam icon.')
L.append('')
L.append('## Trước khi lát')
L.append('')
L.append('1. Chặt cây, dọn đá trong khung %d × %d ô, chừa thêm 1 ô xung quanh.' % (NC, NR))
L.append('2. Đất phải phẳng, **tầng 1**, không có nước. Mỗi ô đường cần đất phẳng thêm 1 ô bên phải và bên dưới.')
side = max(r for r in range(1, NR + 1) if cell(1, r) != '.')
L.append('3. Lát **Đ (xám đậm)** làm khung trước: hàng %d (viền trên), cột 1 và cột %d (từ hàng %d xuống hàng %d), rồi đáy vát từ hàng %d xuống mũi nhọn (xem bản vẽ). Có khung rồi đếm các màu khác dễ hơn.'
         % (top, NC, top, side, side + 1))
L.append('4. Sau đó lát từng hàng theo bảng dưới, từ trên xuống. Mỗi hàng cộng lại đủ %d cột.' % NC)
L.append('')
L.append('Mẹo: hình `ban-ve-6-icon-trinh-sat.png` có số cột / hàng ở mép, vạch đậm cách nhau 5 ô. In ra hoặc mở trên điện thoại để dò.')
L.append('')
L.append('## Từng hàng (trái → phải, cột 1 → %d)' % NC)
L.append('')
L.append('Viết gọn: `Đ×3` = 3 ô xám đậm liền nhau, `.×4` = 4 ô trống. Trong ngoặc là số cột.')
L.append('')
L.append('| Hàng | Ô theo thứ tự (cột) | Đ | X | T | N |')
L.append('|---|---|---|---|---|---|')
for r in range(1, NR + 1):
    seg = []
    for s, e, k in runs(r):
        n = e - s + 1
        if k == '.' and (s == 1 or e == NC): seg.append('.×%d' % n); continue
        seg.append('%s×%d (%s)' % (k, n, str(s) if n == 1 else '%d–%d' % (s, e)))
    c = Counter(cell(x, r) for x in range(1, NC + 1))
    L.append('| %d | %s | %s | %s | %s | %s |' % (r, ' · '.join(seg), *[c[k] or '' for k in 'ĐXTN']))
L.append('| **Tổng** | | **%d** | **%d** | **%d** | **%d** |' % tuple(tot[k] for k in 'ĐXTN'))
L.append('')
L.append('## Bản vẽ')
L.append('')
L.append('![Bản vẽ icon](ban-ve-6-icon-trinh-sat.png)')
L.append('')
L.append('## Lưu ý')
L.append('')
L.append('- Số ô lấy thẳng từ file bản đồ đã Import thử trên petitmaker (không báo lỗi). **Chưa thử trong game.**')
L.append('- Ô đường 1 ô trong game có thể trông mảnh hơn 1 ô (vân đường hoà vào ô bên cạnh). Nếu cánh trắng lẫn vào nền, đổi **N** sang đường tối hơn, hoặc báo tôi làm khe giữa các lông dày 2 ô.')
L.append('- Tải vùng: petitmaker chưa biết ô đường tính bao nhiêu trong game. Vùng quanh icon hiện còn trống nhiều.')
L.append('')
open(out_md, 'w', encoding='utf-8').write('\n'.join(L))

# ---------- bản vẽ ----------
S, M, MT = 30, 44, 70
W, H = M + NC * S + 16, MT + NR * S + 16 + 70
im = Image.new('RGB', (W, H), 'white'); d = ImageDraw.Draw(im)
try:
    f = ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf', 15); fs = ImageFont.truetype('C:/Windows/Fonts/arial.ttf', 13)
except OSError:
    f = fs = ImageFont.load_default()
for r in range(1, NR + 1):
    for c in range(1, NC + 1):
        k = cell(c, r); x, y = M + (c - 1) * S, MT + (r - 1) * S
        if k == '.': d.rectangle([x, y, x + S, y + S], fill=(214, 235, 200), outline=(190, 210, 180)); continue
        v = BY[k]; d.rectangle([x, y, x + S, y + S], fill=v[3], outline=(150, 150, 150))
        d.text((x + S / 2, y + S / 2), k, fill=v[4], font=f, anchor='mm')
for c in range(0, NC + 1):
    x = M + c * S; d.line([x, MT, x, MT + NR * S], fill=(40, 40, 40) if c % 5 == 0 else (150, 150, 150), width=2 if c % 5 == 0 else 1)
for r in range(0, NR + 1):
    y = MT + r * S; d.line([M, y, M + NC * S, y], fill=(40, 40, 40) if r % 5 == 0 else (150, 150, 150), width=2 if r % 5 == 0 else 1)
for c in range(1, NC + 1): d.text((M + (c - .5) * S, MT - 12), str(c), fill='black', font=fs, anchor='mm')
for r in range(1, NR + 1): d.text((M - 8, MT + (r - .5) * S), str(r), fill='black', font=fs, anchor='rm')
d.text((M, 14), 'Icon Trinh sát đoàn — cột 1, hàng 1 = ô (%d, %d); hàng 1 ở phía BẮC' % (GX, GY), fill='black', font=f)
y = MT + NR * S + 22; x = M
for k in 'ĐXTN':
    v = BY[k]; d.rectangle([x, y, x + 22, y + 22], fill=v[3], outline='gray'); d.text((x + 11, y + 11), k, fill=v[4], font=f, anchor='mm')
    t = '%s: %s (%d)' % (v[1], v[2], tot[k]); d.text((x + 30, y + 11), t, fill='black', font=fs, anchor='lm')
    x += 30 + d.textlength(t, font=fs) + 24
    if x > W - 200: x = M; y += 30
im.save(out_png)
print('icon', NC, 'x', NR, 'ô (1,1) =', (GX, GY), 'tổng', dict(tot), sum(tot.values()))
