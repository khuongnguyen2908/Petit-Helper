# Vẽ bản vẽ cận các khu AoT (trại Trinh sát, khu ăn Sasha, hầm nhà Eren, làng đổ nát) — mỗi ô ghi tên món.
# Chạy: python -I ve-ban-ve-khu-aot.py <file bản đồ .json> <ảnh ra .png>
# Toạ độ giống bản vẽ 0–4: ô (0,0) = góc tây bắc sân Nhà hàng xóm; cột tăng về đông, hàng tăng về nam.
import json, re, sys
from PIL import Image, ImageDraw, ImageFont

src, out = sys.argv[1], sys.argv[2]
j = json.load(open(src, encoding='utf-8'))
W, OX, OY = 169, 79, 64
cells = []
for t in j['cells'].split(','):
    m = re.match(r'^(\d+)\*(.*)$', t)
    n, v = (int(m.group(1)), m.group(2)) if m else (1, t)
    cells += [v] * n
def tang(x, y):
    v = cells[y * W + x]
    return 0 if v.startswith('t2') else int(v.split(':')[1]) + 1 if v.startswith('t1:') else 1

FONT, FONTB = 'C:/Windows/Fonts/arial.ttf', 'C:/Windows/Fonts/arialbd.ttf'
font = lambda s, b=False: ImageFont.truetype(FONTB if b else FONT, s)

# món → (chữ viết tắt trong ô, màu, tên đầy đủ trong game, kích thước)
MON = {
    'outdoor-rustic-wooden-fence': ('rào gỗ', (150, 110, 70), 'Rustic Wooden Fence', (1, 1)),
    'utility-laneway-iron-lantern': ('đèn sắt', (110, 110, 120), 'Laneway Iron Lantern', (1, 1)),
    'decoration-wooden-trash-can': ('thùng gỗ', (170, 130, 90), 'Wooden Trash Can', (1, 1)),
    'decoration-leisurely-pause-wooden-bucket': ('xô gỗ', (170, 130, 90), 'Leisurely Pause Wooden Bucket', (1, 1)),
    'furniture-woodland-desk': ('bàn gỗ', (140, 100, 70), 'Woodland Desk', (2, 1)),
    'furniture-laneway-iron-chair': ('ghế sắt', (130, 130, 140), 'Laneway Iron Chair', (1, 1)),
    'furniture-harvest-cart': ('xe kéo', (180, 140, 90), 'Harvest Cart', (2, 1)),
    'decoration-wooden-a-frame-chalkboard': ('bảng gỗ', (120, 100, 80), 'Wooden A-Frame Chalkboard', (1, 1)),
    'decoration-wooden-crossroads-signpost': ('cột biển', (160, 120, 80), 'Wooden Crossroads Signpost', (1, 1)),
    'utility-peach-grove-master-wooden-dummy': ('hình nộm', (170, 130, 90), 'Peach Grove Master Wooden Dummy', (1, 1)),
    'decoration-stone-garden-square-gate-wall': ('cổng vòm', (160, 160, 165), 'Stone Garden Square Gate Wall', (3, 1)),
    'greenery-autumn-reed-thicket': ('lau', (190, 180, 120), 'Autumn Reed Thicket', (1, 1)),
    'decoration-radiant-star-fence': ('rào', (205, 170, 90), 'Radiant Star Fence', (1, 1)),
    'decoration-golden-savanna-tent': ('lều', (230, 190, 120), 'Golden Savanna Tent', (2, 2)),
    'decoration-radiant-star-tent': ('lều', (240, 220, 140), 'Radiant Star Tent', (2, 2)),
    'decoration-research-telescope': ('kính', (150, 180, 220), 'Research Telescope', (1, 1)),
    'decoration-bazaar-castle-decoration': ('trụ sở', (190, 150, 210), 'Bazaar Castle Decoration', (1, 1)),
    'decoration-radiant-star-camp-wagon': ('xe', (200, 160, 120), 'Radiant Star Camp Wagon', (1, 1)),
    'decoration-radiant-star-camp-crate': ('thùng', (180, 140, 100), 'Radiant Star Camp Crate', (1, 1)),
    'furniture-radiant-star-camp-table': ('bàn', (170, 120, 80), 'Radiant Star Camp Table', (2, 1)),
    'furniture-radiant-star-camp-chair': ('ghế', (220, 180, 130), 'Radiant Star Camp Chair', (1, 1)),
    'decoration-radiant-star-campfire': ('lửa', (245, 140, 70), 'Radiant Star Campfire', (1, 1)),
    'furniture-heirloom-weapon-rack': ('giá vũ khí', (160, 160, 170), 'Heirloom Weapon Rack', (2, 1)),
    'decoration-golden-savanna-expedition-pack': ('balo', (190, 170, 110), 'Golden Savanna Expedition Pack', (1, 1)),
    'decoration-radiant-star-streetlamp': ('đèn', (255, 215, 80), 'Radiant Star Streetlamp', (1, 1)),
    'other-cooking-counter': ('bếp', (230, 120, 100), 'Cooking Counter', (2, 1)),
    'decoration-golden-savanna-campfire-fish-rack': ('nướng cá', (240, 150, 90), 'Golden Savanna Campfire Fish Rack', (1, 1)),
    'decoration-food-fair-cart': ('xe đồ ăn', (240, 180, 160), 'Food Fair Cart', (1, 1)),
    'decoration-good-eats-lightbox-sign': ('biển', (250, 230, 120), 'Good Eats Lightbox Sign', (2, 1)),
    'decoration-grainharvesters-wheat-barrel': ('thùng lúa', (220, 200, 120), 'Grainharvesters Wheat Barrel', (1, 1)),
    'furniture-grainharvesters-bench': ('ghế băng', (210, 170, 110), 'Grainharvesters Bench', (2, 1)),
    'furniture-refined-mahogany-long-table': ('bàn dài', (150, 90, 60), 'Refined Mahogany Long Table', (2, 1)),
    'decoration-harvest-produce-pile': ('đống rau', (170, 200, 110), 'Harvest Produce Pile', (1, 1)),
    'decoration-harvest-basket': ('giỏ', (200, 170, 110), 'Harvest Basket', (1, 1)),
    'decoration-food-fair-sign': ('bảng', (240, 200, 150), 'Food Fair Sign', (1, 1)),
    'crop-potato': ('khoai', (200, 160, 90), 'Potato (cây trồng)', (1, 1)),
    'decoration-farm-scarecrow': ('bù nhìn', (220, 190, 120), 'Farm Scarecrow', (1, 1)),
    'furniture-snowmelt-bookcase': ('tủ sách', (140, 110, 90), 'Snowmelt Bookcase', (2, 1)),
    'decoration-reading-room-book-stack': ('sách', (190, 150, 120), 'Reading Room Book Stack', (1, 1)),
    'furniture-reading-room-desk': ('bàn', (160, 120, 90), 'Reading Room Desk', (1, 1)),
    'furniture-reading-room-lounge-chair': ('ghế', (200, 150, 120), 'Reading Room Lounge Chair', (1, 1)),
    'utility-soft-glow-vintage-table-lamp': ('đèn', (255, 215, 80), 'Soft Glow Vintage Table Lamp', (1, 1)),
    'furniture-snowmelt-bookstand': ('kệ sách', (170, 140, 110), 'Snowmelt Bookstand', (1, 1)),
    'decoration-quill-pen-astrology-book': ('bút lông', (180, 170, 200), 'Quill Pen Astrology Book', (1, 1)),
    'decoration-reading-room-notebook': ('sổ', (200, 190, 160), 'Reading Room Notebook', (1, 1)),
    'outdoor-stone-garden-basic-wall': ('tường đổ', (150, 150, 150), 'Stone Garden Basic Wall', (1, 1)),
    'decoration-stone-garden-mossy-rock': ('đá rêu', (120, 150, 110), 'Stone Garden Mossy Rock', (1, 1)),
}
MAU_T = {1: (206, 232, 170), 2: (238, 240, 190), 3: (247, 214, 120), 4: (242, 160, 88), 5: (224, 98, 90), 6: (176, 92, 168), 7: (95, 110, 215)}
DAT, NUOC = (222, 196, 150), (120, 190, 235)

objs = j['objects']
from collections import Counter
da_ve = Counter()
paths = {(o['x'], o['y']): o['catalogId'] for o in objs if o['catalogId'].startswith('path')}
hard = [o for o in objs if not o['catalogId'].startswith('path')]

def ve(x0, y0, x1, y1, tieu_de, ghi_chu, cs=46):
    lm = 40
    w = max((x1 - x0 + 1) * cs + lm + 20, 720)
    fz = font(13); tmp = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    dong = []                                   # tự xuống dòng cho vừa khung
    for s in ghi_chu:
        cur = ''
        for wd in s.split(' '):
            t = (cur + ' ' + wd).strip()
            if tmp.textlength(t, font=fz) > w - lm - 20: dong.append(cur); cur = wd
            else: cur = t
        dong.append(cur)
    tm = 36 + len(dong) * 17 + 24
    h = (y1 - y0 + 1) * cs + tm + 20
    im = Image.new('RGB', (w, h), 'white'); d = ImageDraw.Draw(im)
    d.text((lm, 8), tieu_de, fill='black', font=font(20, True))
    for i, s in enumerate(dong): d.text((lm, 36 + i * 17), s, fill=(60, 60, 60), font=fz)
    X = lambda x: lm + (x - x0) * cs; Y = lambda y: tm + (y - y0) * cs
    for y in range(y0, y1 + 1):
        for x in range(x0, x1 + 1):
            t = tang(x, y); col = NUOC if t == 0 else MAU_T[min(t, 7)]
            p = paths.get((x, y))
            if p in ('path-rustic-dirt', 'path-farmland-crop'): col = DAT
            elif p == 'path-overgrown-dirt': col = (196, 200, 150)
            elif p: col = (214, 214, 200)
            d.rectangle([X(x), Y(y), X(x) + cs, Y(y) + cs], fill=col, outline=(200, 200, 200))
            if t >= 2: d.text((X(x) + 3, Y(y) + 2), str(t), fill=(120, 60, 0), font=font(11, True))
    for o in hard:
        c = o['catalogId']; x, y = o['x'], o['y']
        if c.startswith(('tree', 'plant', 'flower')) or (c.startswith('greenery') and c not in MON):
            if x0 <= x <= x1 and y0 <= y <= y1: d.ellipse([X(x) + cs * .3, Y(y) + cs * .3, X(x) + cs * .7, Y(y) + cs * .7], fill=(70, 140, 70))
            continue
        if c not in MON: continue
        ten, col, _, (bw, bh) = MON[c]
        if o.get('rotation', 0) % 180: bw, bh = bh, bw
        if x + bw <= x0 or x > x1 or y + bh <= y0 or y > y1: continue
        if not (x0 <= x <= x1 and y0 <= y <= y1): continue
        da_ve[c] += 1
        d.rectangle([X(x) + 2, Y(y) + 2, X(x + bw) - 2, Y(y + bh) - 2], fill=col, outline='black', width=2)
        f = font(11, True); words = ten.split(' ')
        lines = [ten] if d.textlength(ten, font=f) <= bw * cs - 6 else words
        for i, s in enumerate(lines):
            tw = d.textlength(s, font=f)
            d.text((X(x) + bw * cs / 2 - tw / 2, Y(y) + bh * cs / 2 - 7 * len(lines) + i * 13), s, fill='black', font=f)
    for x in range(x0, x1 + 1):
        d.text((X(x) + cs / 2 - 8, tm - 16), str(x - OX), fill='black', font=font(11, True))
    for y in range(y0, y1 + 1):
        d.text((6, Y(y) + cs / 2 - 7), str(y - OY), fill='black', font=font(11, True))
    return im

def khung(cat):
    mine = [o for o in objs if o['catalogId'] in cat and o['id'].startswith('aot4-')]; xs = [o['x'] for o in mine]; ys = [o['y'] for o in mine]
    return min(xs), min(ys), max(xs), max(ys)

chung = 'Toạ độ như bản vẽ 0–4: ô (0,0) = góc tây bắc sân Nhà hàng xóm. Ô nâu nhạt = đường Rustic Dirt / đất cày; số nhỏ góc ô = tầng (≥2); chấm xanh = cây.'
a = khung({'decoration-radiant-star-fence', 'outdoor-rustic-wooden-fence'})
p1 = ve(a[0] - 1, a[1] - 2, a[2] + 1, a[3] + 1, 'Khu 1 — Trại Trinh sát (vùng titan, đông bắc, ngoài tường Rose)',
        [chung, 'Rào gỗ 12×7, cổng 3 ô phía bắc (ra tường Maria) có 2 đèn sắt, lối 2 ô phía nam (về Rose). Lều vải kaki, bàn gỗ + ghế sắt, thùng gỗ, xe kéo, hình nộm tập võ.'])
b = khung({'other-cooking-counter', 'crop-potato', 'decoration-farm-scarecrow', 'decoration-harvest-basket'})
p2 = ve(b[0] - 1, b[1] - 1, b[2] + 1, b[3] + 1, 'Khu 2 — Khu ăn của Sasha (vùng titan, tây bắc)',
        [chung, 'Hàng trên: 2 bếp, nướng cá, xe kéo gỗ, bảng gỗ chữ A, thùng lúa. 2 bàn dài + 4 ghế băng. Ruộng khoai tây 4×3 + bù nhìn.'])
c = khung({'furniture-snowmelt-bookcase', 'outdoor-stone-garden-basic-wall', 'decoration-stone-garden-mossy-rock'})
p3 = ve(c[0] - 1, c[1] - 1, c[2] + 1, c[3] + 1, 'Khu 3 — Hầm nhà Eren (vùng titan, đông nam)',
        [chung, 'Nền nhà cũ: viền đất nâng lên tầng 2 (8×5), hố giữa tầng 1 = tầng hầm, lối vào 2 ô ở cạnh bắc.',
         'Trong hầm: tủ sách, chồng sách, bàn + ghế + đèn, kệ sách, sách bút lông, sổ. Quanh nền: mảnh tường đổ + đá rêu.'])
ruins = sorted({(o['x'], o['y']) for o in objs if o['id'].startswith('aot5-') and o['catalogId'] == 'outdoor-stone-garden-basic-wall'})
gates = [o for o in objs if o['catalogId'] == 'decoration-stone-garden-square-gate-wall']
mx = min(ruins, key=lambda t: abs(t[0] - 47) + abs(t[1] - 46))       # nền nhà mẫu (tây bắc)
nen = [t for t in ruins if abs(t[0] - mx[0]) <= 6 and abs(t[1] - mx[1]) <= 6]
r0x, r0y = min(t[0] for t in nen), min(t[1] for t in nen); r1x, r1y = max(t[0] for t in nen), max(t[1] for t in nen)
p4 = ve(r0x - 2, r0y - 2, r1x + 3, r1y + 2, 'Khu 4 — Làng đổ nát vùng titan (1 nền nhà mẫu)',
        [chung, 'Ô xanh rêu nhạt = đường Overgrown Dirt (nền đất cỏ mọc). Vùng titan có 12 nền nhà kiểu này, nối bằng lối Overgrown Dirt. Mỗi nền: viền Stone Garden Basic Wall đứt quãng + đá rêu, chừa cửa phía nam, 1 món bỏ lại (thùng, xô, lau…).',
         'Cổng vòm đá (Stone Garden Square Gate Wall) đặt ở 8 quận tường Rose + Sina, ngay chỗ lối đi xuyên tường: ' +
         '; '.join('(%d,%d)%s' % (g['x'] - OX, g['y'] - OY, ' xoay 90°' if g.get('rotation', 0) % 180 else '') for g in gates) + '.'])
# bảng tên món (tên tiếng Anh trong game)
dung = sorted(da_ve)
dem = da_ve
rows = [f'{MON[k][0]:<11} = {MON[k][2]}  × {dem[k]}' for k in dung]
pw = max(p.width for p in (p1, p2, p3, p4))
leg_h = 40 + ((len(rows) + 1) // 2) * 18
img = Image.new('RGB', (pw, p1.height + p2.height + p3.height + p4.height + leg_h + 25), 'white')
yy = 0
for p in (p1, p2, p3, p4): img.paste(p, (0, yy)); yy += p.height + 5
d = ImageDraw.Draw(img); d.text((40, yy + 6), 'Chữ trong ô → tên món trong game (tiếng Anh) × số lượng:', fill='black', font=font(15, True))
half = (len(rows) + 1) // 2
for i, s in enumerate(rows):
    d.text((40 + (i // half) * (pw // 2), yy + 30 + (i % half) * 18), s, fill='black', font=font(12))
img.save(out, optimize=True); print('saved', out, img.size)
