# Vẽ bản vẽ xây (số tầng từng ô) từ file bản đồ petitmaker.
# Chạy: python ve-ban-ve-xay.py <file bản đồ .json> <file hình đảo tafa-shape.json> <thư mục ra>
# Toạ độ: lấy góc tây bắc (trên-trái) của sân Nhà hàng xóm làm ô (0,0). Cột tăng về phía đông, hàng tăng về phía nam.
import json, re, sys, os
from PIL import Image, ImageDraw, ImageFont

src, shape_file, out = sys.argv[1], sys.argv[2], sys.argv[3]
j = json.load(open(src, encoding='utf-8'))
Z = json.load(open(shape_file, encoding='utf-8'))
W, H = 169, 140
OX, OY = 79, 64  # góc tây bắc sân Nhà hàng xóm (sân 20 × 27 ô)

cells = []
for t in j['cells'].split(','):
    m = re.match(r'^(\d+)\*(.*)$', t)
    n, v = (int(m.group(1)), m.group(2)) if m else (1, t)
    cells += [v] * n
def tang(x, y):  # tầng trong game = độ cao petitmaker + 1; 0 = nước
    v = cells[y * W + x]
    if v.startswith('t2'): return 0
    if v.startswith('t1:'): return int(v.split(':')[1]) + 1
    return 1

FONT = 'C:/Windows/Fonts/arial.ttf'; FONTB = 'C:/Windows/Fonts/arialbd.ttf'
def font(sz, bold=False): return ImageFont.truetype(FONTB if bold else FONT, sz)
MAU = {1: (206, 232, 170), 2: (238, 240, 190), 3: (247, 214, 120), 4: (242, 160, 88), 5: (224, 98, 90), 6: (176, 92, 168), 7: (95, 110, 215)}
NUOC, CAT, BIEN = (120, 190, 235), (246, 228, 178), (170, 215, 245)
TEN = {'myhouse': 'My House', 'pine-cabin': 'Pine', 'peach-cabin': 'Peach', 'orchard-cabin': 'Orchard', 'forest-cabin': 'Forest', 'plush-cabin': 'Plush',
       'boat-cabin': 'Boat', 'fluorite-cabin': 'Fluorite', 'sunset-cabin': 'Sunset', 'starbay-cabin': 'Starbay', 'bamboo-cabin': 'Bamboo', 'wave-cabin': 'Wave'}
SZ = {'building-myhouse': (5, 5)}
objs = j['objects']
def size(o):
    c = o['catalogId']
    if c.startswith('building'): return SZ.get(c, (4, 5))
    if c.startswith('ramp'): return (3, 2) if o['rotation'] % 180 else (2, 3)
    return (1, 1)
paths = {(o['x'], o['y']) for o in objs if o['catalogId'].startswith('path')}
camp = [o for o in objs if o['catalogId'] == 'utility-peach-grove-master-wooden-dummy']
lamps = [(o['x'], o['y']) for o in objs if o['catalogId'] == 'decoration-stone-garden-pagoda-lantern']

def ve(x0, y0, x1, y1, cs, so, ten_file, tieu_de):
    """Vẽ vùng ô [x0..x1]×[y0..y1], mỗi ô cs px; so=True thì ghi số tầng vào ô."""
    lm, tm = 44, 64
    w, h = (x1 - x0 + 1) * cs + lm + 20, (y1 - y0 + 1) * cs + tm + 70
    im = Image.new('RGB', (w, h), 'white'); d = ImageDraw.Draw(im)
    d.text((lm, 8), tieu_de, fill='black', font=font(18, True))
    d.text((lm, 32), 'Số trong ô = tầng trong game (tầng 1 = mặt đất, để trống). Toạ độ: cột (đông +), hàng (nam +), ô (0,0) = góc tây bắc sân Nhà hàng xóm.', fill=(60, 60, 60), font=font(12))
    X = lambda x: lm + (x - x0) * cs; Y = lambda y: tm + (y - y0) * cs
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            z = Z[y][x]
            if z == 0: col = BIEN
            elif z in (1, 4): col = CAT
            else:
                t = tang(x, y); col = NUOC if t == 0 else MAU[min(t, 7)]
                if t == 1 and (x, y) in paths: col = (214, 214, 200)
            d.rectangle([X(x), Y(y), X(x) + cs, Y(y) + cs], fill=col)
            if so and z == 2 and tang(x, y) >= 2:
                s = str(tang(x, y)); f = font(max(8, cs - 7), True)
                tw = d.textlength(s, font=f); d.text((X(x) + (cs - tw) / 2, Y(y) + 1), s, fill=(30, 30, 30), font=f)
    for x in range(x0, x1 + 2):  # lưới: mảnh mỗi ô, đậm mỗi 5 ô
        k = x - OX; d.line([X(x), tm, X(x), Y(y1 + 1)], fill=(90, 90, 90) if k % 5 == 0 else (200, 200, 200), width=2 if k % 10 == 0 else 1)
    for y in range(y0, y1 + 2):
        k = y - OY; d.line([lm, Y(y), X(x1 + 1), Y(y)], fill=(90, 90, 90) if k % 5 == 0 else (200, 200, 200), width=2 if k % 10 == 0 else 1)
    step = 5 if cs >= 12 else 10
    for x in range(x0, x1 + 1):
        if (x - OX) % step == 0: d.text((X(x) + 2, tm - 16), str(x - OX), fill='black', font=font(12, True)); d.text((X(x) + 2, Y(y1 + 1) + 3), str(x - OX), fill='black', font=font(12, True))
    for y in range(y0, y1 + 1):
        if (y - OY) % step == 0: d.text((4, Y(y) + 1), str(y - OY), fill='black', font=font(12, True))
    # sân Nhà hàng xóm + ô mốc (0,0)
    if x0 <= OX + 20 and x1 >= OX and y0 <= OY + 27 and y1 >= OY:
        cl = lambda v, lo, hi: max(lo, min(hi, v))
        d.rectangle([cl(X(OX), lm, X(x1 + 1)), cl(Y(OY), tm, Y(y1 + 1)), cl(X(OX + 20), lm, X(x1 + 1)), cl(Y(OY + 27), tm, Y(y1 + 1))], outline=(40, 40, 40), width=3)
        if x0 <= OX <= x1 and y0 <= OY <= y1: d.rectangle([X(OX), Y(OY), X(OX) + cs, Y(OY) + cs], outline=(220, 0, 0), width=3)
        cxp, cyp = X(OX + 10), Y(OY + 13)
        if x0 <= OX and OX + 20 <= x1 and y0 <= OY and OY + 27 <= y1:
            f = font(14 if cs < 12 else 16, True); s = 'Sân Nhà hàng xóm'; tw = d.textlength(s, font=f); d.text((cxp - tw / 2, cyp - 8), s, fill='black', font=f)
    for (lx, ly) in lamps:
        if x0 <= lx <= x1 and y0 <= ly <= y1: d.ellipse([X(lx) + cs * 0.25, Y(ly) + cs * 0.25, X(lx) + cs * 0.75, Y(ly) + cs * 0.75], fill=(255, 200, 0), outline='black')
    for o in objs:
        c = o['catalogId']
        if not (c.startswith('building') or c.startswith('ramp')): continue
        bw, bh = size(o); x, y = o['x'], o['y']
        if x + bw < x0 or x > x1 + 1 or y + bh < y0 or y > y1 + 1: continue
        if c.startswith('building'):
            d.rectangle([X(x), Y(y), X(x + bw), Y(y + bh)], fill=(150, 100, 60), outline='black', width=2)
            s = TEN.get(c[9:], c[9:]); f = font(11 if cs < 12 else 13, True); tw = d.textlength(s, font=f)
            d.text((X(x) + bw * cs / 2 - tw / 2, Y(y) + bh * cs / 2 - 7), s, fill='white', font=f)
        else:
            d.rectangle([X(x), Y(y), X(x + bw), Y(y + bh)], fill=(90, 90, 90), outline='black', width=2)
            arrow = '↓' if o['rotation'] == 0 else '→' if o['rotation'] == 90 else '↑' if o['rotation'] == 180 else '←'
            s = arrow + str(o['elevation'] + 1); f = font(11 if cs < 12 else 13, True); tw = d.textlength(s, font=f)
            d.text((X(x) + bw * cs / 2 - tw / 2, Y(y) + bh * cs / 2 - 7), s, fill='white', font=f)
    if camp:
        xs = [o['x'] for o in camp]; ys = [o['y'] for o in camp]; cx0, cy0 = min(xs) - 1, min(ys) - 4
        if x0 <= cx0 <= x1 and y0 <= cy0 <= y1:
            d.rectangle([X(cx0), Y(cy0), X(cx0 + 10), Y(cy0 + 7)], outline=(200, 0, 0), width=3)
            d.text((X(cx0), Y(cy0 + 7) + 2), 'Doanh trại', fill=(200, 0, 0), font=font(13, True))
    # chú thích
    yy = Y(y1 + 1) + 22; xx = lm
    for t in range(2, 8):
        d.rectangle([xx, yy, xx + 18, yy + 18], fill=MAU[t], outline='black'); d.text((xx + 22, yy + 2), f'tầng {t}', fill='black', font=font(13)); xx += 82
    d.rectangle([xx, yy, xx + 18, yy + 18], fill=(150, 100, 60), outline='black'); d.text((xx + 22, yy + 2), 'nhà', fill='black', font=font(13)); xx += 60
    d.rectangle([xx, yy, xx + 18, yy + 18], fill=(90, 90, 90), outline='black'); d.text((xx + 22, yy + 2), 'cầu thang (mũi tên = hướng đi xuống, số = tầng trên)', fill='black', font=font(13)); xx += 360
    d.ellipse([xx, yy + 3, xx + 12, yy + 15], fill=(255, 200, 0), outline='black'); d.text((xx + 16, yy + 2), 'đèn đá', fill='black', font=font(13))
    im.save(os.path.join(out, ten_file), optimize=True)
    print('saved', ten_file, im.size)

# vùng có xây (mọi ô cao từ tầng 2) + chừa 2 ô
pts = [(x, y) for y in range(H) for x in range(W) if Z[y][x] == 2 and tang(x, y) >= 2]
bx0, bx1 = min(p[0] for p in pts) - 2, max(p[0] for p in pts) + 2
by0, by1 = min(p[1] for p in pts) - 2, max(p[1] for p in pts) + 2
ve(bx0, by0, bx1, by1, 8, False, 'ban-ve-0-toan-canh.png', 'Bản vẽ 0 — Toàn cảnh (màu = tầng)')
CXm, CYm = 88, 76  # tâm thành (trục 2 đường chính)
ve(bx0, by0, CXm + 1, CYm + 1, 17, True, 'ban-ve-1-tay-bac.png', 'Bản vẽ 1 — Góc TÂY BẮC (trên-trái)')
ve(CXm - 1, by0, bx1, CYm + 1, 17, True, 'ban-ve-2-dong-bac.png', 'Bản vẽ 2 — Góc ĐÔNG BẮC (trên-phải)')
ve(bx0, CYm - 1, CXm + 1, by1, 17, True, 'ban-ve-3-tay-nam.png', 'Bản vẽ 3 — Góc TÂY NAM (dưới-trái)')
ve(CXm - 1, CYm - 1, bx1, by1, 17, True, 'ban-ve-4-dong-nam.png', 'Bản vẽ 4 — Góc ĐÔNG NAM (dưới-phải)')
print('bbox (toạ độ mốc):', bx0 - OX, by0 - OY, bx1 - OX, by1 - OY)
