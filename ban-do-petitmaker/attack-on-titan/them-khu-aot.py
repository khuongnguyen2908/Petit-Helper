# Thêm 3 khu ý tưởng Attack on Titan vào bản đồ đang làm (không dựng lại cả đảo, giữ nét người dùng đã vẽ):
#   1. Trại Trinh sát  — vùng titan đông bắc, sát tường Maria
#   2. Khu ăn của Sasha — cạnh doanh trại cũ (vòng Rose tây bắc): bếp, bàn dài, xe đồ ăn, ruộng khoai tây
#   3. Hầm nhà Eren    — vùng titan tây nam, gần cổng nam bị phá: nền nhà đổ nát + hầm trũng chứa sách
# Mặt Titan Đại hình và đồi cây Eren–Mikasa người dùng đã tự xây trong game (ngoài tường phía tây / tây nam) → tránh vùng đó.
# Chạy: python -I them-khu-aot.py <bản vào.json> <bản ra.json>
import json, re, sys

W, H, CX, CY = 169, 140, 88, 76
src, dst = sys.argv[1], sys.argv[2]
j = json.load(open(src, encoding='utf-8'))

# ---------- đất ----------
cells = []
for t in j['cells'].split(','):
    m = re.match(r'^(\d+)\*(.*)$', t)
    n, v = (int(m.group(1)), m.group(2)) if m else (1, t)
    cells += [v] * n
assert len(cells) == W * H
isW = lambda x, y: cells[y * W + x].startswith('t2')
def E(x, y):  # độ cao petitmaker (0 = tầng 1)
    v = cells[y * W + x]
    return int(v.split(':')[1]) if v.startswith('t1:') else 0
def setE(x, y, e): cells[y * W + x] = 't1:%d' % e if e > 0 else '_'

# ---------- kích thước đồ (lấy từ danh mục petitmaker 18/12/2026) ----------
SZ = {'building-myhouse': (5, 5), 'decoration-wheatfield-windmill': (2, 2), 'decoration-radiant-star-tent': (2, 2),
      'decoration-golden-savanna-tent': (2, 2), 'decoration-meadow-nap-tent': (3, 3), 'decoration-stone-garden-rockery': (2, 2),
      'decoration-wildwood-bonfire': (2, 2), 'furniture-food-stall': (2, 1), 'furniture-bazaar-stall': (2, 1),
      'furniture-holiday-darkwood-stall': (2, 1), 'furniture-harvest-cart': (2, 1), 'decoration-grainharvesters-haystacks': (2, 1),
      'furniture-heirloom-weapon-rack': (2, 1), 'furniture-radiant-star-camp-table': (2, 1), 'furniture-refined-mahogany-long-table': (2, 1),
      'furniture-grainharvesters-bench': (2, 1), 'decoration-good-eats-lightbox-sign': (2, 1), 'other-cooking-counter': (2, 1),
      'furniture-snowmelt-bookcase': (2, 1), 'furniture-radiant-star-bench': (2, 1)}
def sz(c, rot=0):
    if c.startswith('building'): w, h = SZ.get(c, (4, 5))
    elif c.startswith('ramp'): w, h = (2, 3)
    else: w, h = SZ.get(c, (1, 1))
    return (h, w) if rot % 180 else (w, h)
SOFT = re.compile(r'^(tree|plant|flower|greenery|decoration-stone-garden-mossy-rock)')

objs = j['objects']
occ = {}
def reocc():
    occ.clear()
    for i, o in enumerate(objs):
        w, h = sz(o['catalogId'], o.get('rotation', 0))
        for yy in range(o['y'], o['y'] + h):
            for xx in range(o['x'], o['x'] + w): occ[(xx, yy)] = i
reocc()

def clear_soft(x, y, w, h):
    """Bỏ cây / hoa / đá rêu chồng lên vùng (kể cả chân rộng của chúng)."""
    global objs
    kill = set()
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            i = occ.get((xx, yy))
            if i is not None and SOFT.match(objs[i]['catalogId']): kill.add(i)
    objs = [o for i, o in enumerate(objs) if i not in kill]
    reocc(); return len(kill)

def hard_in(x, y, w, h):
    return any(occ.get((xx, yy)) is not None and not SOFT.match(objs[occ[(xx, yy)]]['catalogId'])
               for yy in range(y, y + h) for xx in range(x, x + w))

def flat(x, y, w, h, e=0):
    return all(0 <= xx < W and 0 <= yy < H and not isW(xx, yy) and E(xx, yy) == e for yy in range(y, y + h) for xx in range(x, x + w))

def ell(x, y, rx, ryn, rys):
    return (((x - CX) / rx) ** 2 + ((y - CY) / (ryn if y < CY else rys)) ** 2) ** 0.5

def find(w, h, nx, ny, zone, pad=1):
    """Tìm hình chữ nhật w×h (cộng viền pad) toàn tầng 1, không đụng đồ cứng, đúng vùng; gần (nx, ny) nhất."""
    for rr in range(0, 30):
        for dy in range(-rr, rr + 1):
            for dx in range(-rr, rr + 1):
                if max(abs(dx), abs(dy)) != rr: continue
                x, y = nx + dx, ny + dy
                if not flat(x - pad, y - pad, w + 2 * pad, h + 2 * pad): continue
                if hard_in(x - pad, y - pad, w + 2 * pad, h + 2 * pad): continue
                if not all(zone(xx, yy) for yy in (y, y + h - 1) for xx in (x, x + w - 1)): continue
                return x, y
    return None

new_id = [0]
added = []
def put(c, x, y, rot=0):
    """Đặt món, cần nền phẳng = chân + 1 ô phải/dưới (lưới đồ lệch nửa ô), không chồng đồ khác."""
    w, h = sz(c, rot); e = E(x, y)
    if not flat(x, y, w + 1, h + 1, e): return False
    if any((xx, yy) in occ for yy in range(y, y + h) for xx in range(x, x + w)): return False
    new_id[0] += 1
    o = {'id': 'aot4-%d' % new_id[0], 'catalogId': c, 'x': x, 'y': y, 'rotation': rot, 'elevation': e}
    objs.append(o); added.append(o)
    for yy in range(y, y + h):
        for xx in range(x, x + w): occ[(xx, yy)] = len(objs) - 1
    return True

report = []
off_axis = lambda x, y: abs(x - CX) > 9 and abs(y - CY) > 9          # tránh 12 quận nằm trên 2 trục
def region(sx, sy):
    """Loang từ 1 ô mặt đất qua các ô tầng 1 (không nước), chặn ở tường (ô cao) và ở dải 2 trục cổng → đúng 1 góc của 1 vòng."""
    seen, st = {(sx, sy)}, [(sx, sy)]
    while st:
        x, y = st.pop()
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if (nx, ny) in seen or not (0 <= nx < W and 0 <= ny < H): continue
            if isW(nx, ny) or E(nx, ny) != 0 or not off_axis(nx, ny): continue
            seen.add((nx, ny)); st.append((nx, ny))
    return lambda x, y: (x, y) in seen

def fits(zone, x, y, w, h):
    """Mọi ô của khung w×h và thêm 1 ô phải/dưới: trong vùng, tầng 1, không đồ cứng (cây thì dọn được)."""
    return (all(zone(xx, yy) for yy in range(y, y + h + 1) for xx in range(x, x + w + 1))
            and flat(x, y, w + 1, h + 1) and not hard_in(x, y, w + 1, h + 1))
def near(zone, w, h, nx, ny):
    c = [(x, y) for y in range(H) for x in range(W) if zone(x, y) and fits(zone, x, y, w, h)]
    return min(c, key=lambda p: (p[0] - nx) ** 2 + (p[1] - ny) ** 2) if c else None
def dirt(x0, y0, w, h):
    for yy in range(y0, y0 + h):
        for xx in range(x0, x0 + w):
            if (xx, yy) not in occ: put('path-rustic-dirt', xx, yy)

# Vùng (loang từ 1 ô): vòng Rose cả 4 góc đã kín nhà → 3 khu đặt ở vùng titan (giữa Rose và Maria)
titan_ne, titan_nw, titan_se = region(110, 40), region(57, 44), region(119, 101)

# ---------- 1. Trại Trinh sát: 12 × 7, rào sao vàng; cổng 3 ô phía bắc (ra tường Maria), lối 2 ô phía nam ----------
p = near(titan_ne, 12, 7, 110, 38)
if p:
    x0, y0 = p; cut = clear_soft(x0, y0, 13, 8)
    for xx in range(x0, x0 + 12):
        if not (x0 + 4 <= xx <= x0 + 6): put('decoration-radiant-star-fence', xx, y0)
        if not (x0 + 5 <= xx <= x0 + 6): put('decoration-radiant-star-fence', xx, y0 + 6)
    for yy in range(y0 + 1, y0 + 6):
        put('decoration-radiant-star-fence', x0, yy); put('decoration-radiant-star-fence', x0 + 11, yy)
    ix, iy = x0 + 1, y0 + 1                                                   # trong rào 10 × 5
    put('decoration-golden-savanna-tent', ix + 1, iy)                         # lều chỉ huy (lều 3×3 bị trang dời nửa ô → dùng 2×2)
    put('decoration-radiant-star-tent', ix + 4, iy); put('decoration-radiant-star-tent', ix + 7, iy)
    put('decoration-research-telescope', ix + 9, iy)                          # nhìn ra vùng titan
    put('decoration-bazaar-castle-decoration', ix + 5, iy + 2)                # "trụ sở"
    put('decoration-radiant-star-camp-wagon', ix + 7, iy + 2); put('decoration-radiant-star-camp-wagon', ix + 8, iy + 3)
    put('decoration-radiant-star-camp-crate', ix + 9, iy + 2); put('decoration-radiant-star-camp-crate', ix + 9, iy + 3)
    put('furniture-radiant-star-camp-table', ix, iy + 3)
    put('furniture-radiant-star-camp-chair', ix + 2, iy + 3); put('furniture-radiant-star-camp-chair', ix, iy + 4)
    put('furniture-radiant-star-camp-chair', ix + 1, iy + 4)
    put('decoration-radiant-star-campfire', ix + 4, iy + 3)
    put('furniture-heirloom-weapon-rack', ix + 6, iy + 4)
    put('decoration-golden-savanna-expedition-pack', ix + 3, iy + 4); put('decoration-golden-savanna-expedition-pack', ix + 5, iy + 4)
    dirt(ix, iy, 10, 5)
    for xx in (x0 + 3, x0 + 7):                                               # 2 đèn ở cổng bắc
        put('decoration-radiant-star-streetlamp', xx, y0 - 1) or put('decoration-radiant-star-streetlamp', xx, y0 - 2)
    report.append('trai-trinh-sat %d,%d (bo %d cay)' % (x0, y0, cut))
else: report.append('trai-trinh-sat KHONG CHO')

# ---------- 2. Khu ăn của Sasha: 9 × 5 — bếp, 2 bàn dài + ghế băng, xe đồ ăn, ruộng khoai tây ----------
p = near(titan_nw, 9, 5, 58, 44)
if p:
    x0, y0 = p; cut = clear_soft(x0, y0, 10, 6)
    put('other-cooking-counter', x0, y0); put('other-cooking-counter', x0 + 2, y0)       # bếp nấu
    put('decoration-golden-savanna-campfire-fish-rack', x0 + 4, y0); put('decoration-food-fair-cart', x0 + 5, y0)
    put('decoration-good-eats-lightbox-sign', x0 + 6, y0); put('decoration-grainharvesters-wheat-barrel', x0 + 8, y0)
    put('furniture-grainharvesters-bench', x0, y0 + 1); put('furniture-grainharvesters-bench', x0 + 2, y0 + 1)
    put('furniture-refined-mahogany-long-table', x0, y0 + 2); put('furniture-refined-mahogany-long-table', x0 + 2, y0 + 2)
    put('furniture-grainharvesters-bench', x0, y0 + 3); put('furniture-grainharvesters-bench', x0 + 2, y0 + 3)
    put('decoration-harvest-produce-pile', x0, y0 + 4); put('decoration-harvest-basket', x0 + 1, y0 + 4)
    put('decoration-food-fair-sign', x0 + 4, y0 + 2)
    for yy in range(y0 + 1, y0 + 4):                                                     # ruộng khoai tây 4 × 3
        for xx in range(x0 + 5, x0 + 9): put('crop-potato', xx, yy)
    put('decoration-farm-scarecrow', x0 + 8, y0 + 4)
    dirt(x0, y0, 5, 5)
    report.append('khu-an-sasha %d,%d (bo %d cay)' % (x0, y0, cut))
else: report.append('khu-an-sasha KHONG CHO')

# ---------- 3. Hầm nhà Eren: viền đất tầng 2 (dày 1) bao hố 6 × 3, lối vào 2 ô phía bắc ----------
p = near(titan_se, 8, 5, 101, 107)
if p:
    x0, y0 = p; cut = clear_soft(x0 - 2, y0 - 2, 12, 9)
    for yy in range(y0, y0 + 5):
        for xx in range(x0, x0 + 8):
            ring = xx in (x0, x0 + 7) or yy in (y0, y0 + 4)
            if ring and not (yy == y0 and x0 + 3 <= xx <= x0 + 4): setE(xx, yy, 1)
    put('furniture-snowmelt-bookcase', x0 + 1, y0 + 1)                                    # tủ sách
    put('decoration-reading-room-book-stack', x0 + 3, y0 + 2)
    put('furniture-reading-room-desk', x0 + 4, y0 + 1); put('furniture-reading-room-lounge-chair', x0 + 4, y0 + 2)
    put('utility-soft-glow-vintage-table-lamp', x0 + 5, y0 + 1)
    put('furniture-snowmelt-bookstand', x0 + 5, y0 + 2)                                   # rương sách
    put('decoration-quill-pen-astrology-book', x0 + 1, y0 + 2); put('decoration-reading-room-notebook', x0 + 2, y0 + 2)
    n = 0                                                                                 # mảnh tường đổ quanh nền nhà
    for xx, yy in [(x0 - 2, y0), (x0 - 2, y0 + 2), (x0 + 9, y0 + 1), (x0 + 9, y0 + 3), (x0 + 1, y0 + 6), (x0 + 5, y0 + 6), (x0 + 1, y0 - 2), (x0 + 6, y0 - 2)]:
        if put('outdoor-stone-garden-basic-wall', xx, yy): n += 1
    for xx, yy in [(x0 - 2, y0 + 4), (x0 + 9, y0 + 5), (x0 + 3, y0 + 6)]: put('decoration-stone-garden-mossy-rock', xx, yy)
    report.append('ham-nha-eren %d,%d (bo %d cay, %d manh tuong)' % (x0, y0, cut, n))
else: report.append('ham-nha-eren KHONG CHO')

# ---------- tải mỗi khu 13×13 ----------
LV = {}
def chunk(o): return (o['x'] + 15) // 13, (o['y'] + 23) // 13
load = {}
for o in objs:
    c = o['catalogId']
    lv = 0 if c.startswith('path') else 600 if c.startswith('building') else 300 if c.startswith('tree') else 75 if c.startswith(('flower', 'plant')) else 200 if c.startswith('crop') else 150
    load[chunk(o)] = load.get(chunk(o), 0) + lv
touched = {chunk(o) for o in added}

def rle(a):
    out, p, n = [], a[0], 1
    for v in a[1:]:
        if v == p: n += 1
        else: out.append('%d*%s' % (n, p) if n > 1 else p); p, n = v, 1
    out.append('%d*%s' % (n, p) if n > 1 else p); return ','.join(out)
j['cells'] = rle(cells); j['objects'] = objs
for k in ('history', 'manifest'): j.pop(k, None)  # manifest có mã kiểm toàn vẹn của bản cũ → bỏ
json.dump(j, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print(' | '.join(report))
print('them %d mon, tong %d mon; tai uoc tinh khu bi dong: %s' % (len(added), len(objs), sorted((k, load[k]) for k in touched)))
from collections import Counter
print(Counter(o['catalogId'] for o in added).most_common())
