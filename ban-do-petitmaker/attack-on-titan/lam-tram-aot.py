# Làm đảo trầm hơn, giống bối cảnh Attack on Titan (cả đảo, mức mạnh — người dùng chốt 18/12/2026):
#   1. Thay đồ "dễ thương" (bộ Radiant Star sao vàng, đèn chùa, rào bông lúa, biển đèn, xe hội chợ…) bằng đồ gỗ / sắt / đá.
#   2. Bớt hoa và cây hoa; vùng titan + ngoài tường thành rừng thông sẫm.
#   3. Đường: Square Brick → Park Stone (đá cuội nâu xám); Seaside Wave trên đỉnh tường Maria → Park Stone (lối tuần tra).
#      Seaside Wave cạnh nhà Pine (tầng 2) giữ làm mương nước.
#   4. Cổng vòm đá (Stone Garden Square Gate Wall) ở 8 quận tường Rose + Sina.
#   5. Làng đổ nát ở vùng titan (giữa Rose và Maria): nền nhà gãy, đường làng cỏ mọc, đồ bỏ lại.
# Chạy: python -I lam-tram-aot.py <bản vào.json> <bản ra.json>
import json, re, sys, math, random
from collections import Counter

W, H, CX, CY = 169, 140, 88, 76
src, dst = sys.argv[1], sys.argv[2]
j = json.load(open(src, encoding='utf-8'))
rnd = random.Random(1812)

cells = []
for t in j['cells'].split(','):
    m = re.match(r'^(\d+)\*(.*)$', t)
    n, v = (int(m.group(1)), m.group(2)) if m else (1, t)
    cells += [v] * n
assert len(cells) == W * H
isW = lambda x, y: cells[y * W + x].startswith('t2')
def E(x, y):
    v = cells[y * W + x]
    return int(v.split(':')[1]) if v.startswith('t1:') else 0

# vòng tường (giống dung-ban-do-aot.js)
WALLS = {'Maria': (53, 52, 40), 'Rose': (40, 34, 30), 'Sina': (20, 20, 20)}
def radial(x, y, w):
    rx, ryN, ryS = WALLS[w]; dx, dy = x + 0.5 - CX, y + 0.5 - CY
    ry = ryN if dy < 0 else ryS; p = math.hypot(dx, dy); e = math.hypot(dx / rx, dy / ry)
    return -1e9 if e == 0 else p * (1 - 1 / e)
def ring(x, y):
    if radial(x, y, 'Sina') < 0: return 'sina'
    if radial(x, y, 'Rose') < 0: return 'rose'
    if radial(x, y, 'Maria') < 0: return 'maria'
    return 'out'

# kích thước + tải (danh mục petitmaker 18/12/2026)
SZ = {'building-myhouse': (5, 5), 'decoration-wheatfield-windmill': (2, 2), 'decoration-radiant-star-tent': (2, 2),
      'decoration-golden-savanna-tent': (2, 2), 'decoration-stone-garden-rockery': (2, 2), 'decoration-wildwood-bonfire': (2, 2),
      'furniture-food-stall': (2, 1), 'furniture-bazaar-stall': (2, 1), 'furniture-holiday-darkwood-stall': (2, 1),
      'furniture-harvest-cart': (2, 1), 'decoration-grainharvesters-haystacks': (2, 1), 'furniture-heirloom-weapon-rack': (2, 1),
      'furniture-radiant-star-camp-table': (2, 1), 'furniture-woodland-desk': (2, 1), 'furniture-refined-mahogany-long-table': (2, 1),
      'furniture-grainharvesters-bench': (2, 1), 'decoration-good-eats-lightbox-sign': (2, 1), 'other-cooking-counter': (2, 1),
      'furniture-snowmelt-bookcase': (2, 1), 'decoration-stone-garden-square-gate-wall': (3, 1), 'furniture-stone-garden-bench': (2, 1)}
LOAD = {'building-myhouse': 500, 'crop-potato': 200, 'decoration-bazaar-castle-decoration': 250, 'decoration-farm-scarecrow': 250,
        'decoration-food-fair-cart': 250, 'decoration-golden-savanna-campfire-fish-rack': 125, 'decoration-golden-savanna-expedition-pack': 175,
        'decoration-golden-savanna-tent': 150, 'decoration-grainharvesters-haystacks': 175, 'decoration-harvest-basket': 150,
        'decoration-harvest-produce-pile': 125, 'decoration-leisurely-pause-octagonal-well': 200, 'decoration-radiant-star-camp-wagon': 200,
        'decoration-radiant-star-tent': 200, 'decoration-research-telescope': 175, 'decoration-stone-garden-rockery': 125,
        'decoration-sunflower-well': 175, 'decoration-wheatfield-windmill': 375, 'decoration-wildwood-bonfire': 175,
        'decoration-wooden-crossroads-signpost': 150, 'furniture-bazaar-stall': 250, 'furniture-food-stall': 150, 'furniture-harvest-cart': 150,
        'furniture-heirloom-weapon-rack': 150, 'furniture-holiday-darkwood-stall': 200, 'furniture-radiant-star-camp-chair': 125,
        'furniture-radiant-star-camp-table': 125, 'furniture-refined-mahogany-long-table': 200, 'furniture-snowmelt-bookcase': 150,
        'furniture-snowmelt-bookstand': 175, 'furniture-woodland-desk': 125, 'greenery-verdant-guardian-topiary': 200,
        'other-cooking-counter': 400, 'tree-apple': 375, 'tree-baobab': 275, 'tree-dragonblood': 325, 'tree-fir': 200, 'tree-ginkgo': 300,
        'tree-mango': 350, 'tree-peach': 300, 'tree-plum': 400, 'tree-welcoming-pine': 300, 'utility-soft-glow-vintage-table-lamp': 150}
def load_of(c):
    if c.startswith('path'): return 0
    if c.startswith('building'): return LOAD.get(c, 600)
    if c.startswith(('flower', 'plant')): return 75
    return LOAD.get(c, 100)
def sz(c, rot=0):
    if c.startswith('building'): w, h = SZ.get(c, (4, 5))
    elif c.startswith('ramp'): w, h = (2, 3)
    else: w, h = SZ.get(c, (1, 1))
    return (h, w) if rot % 180 else (w, h)
SOFT = re.compile(r'^(tree|plant|flower|greenery|decoration-stone-garden-mossy-rock)')
isPath = lambda c: c.startswith('path')

objs = [dict(o) for o in j['objects']]
dead = set()                     # chỉ số món bị bỏ
occ, pth = {}, {}                # ô → chỉ số món (đồ) / (đường)
def reocc():
    occ.clear(); pth.clear()
    for i, o in enumerate(objs):
        if i in dead: continue
        w, h = sz(o['catalogId'], o.get('rotation', 0))
        tgt = pth if isPath(o['catalogId']) else occ
        for yy in range(o['y'], o['y'] + h):
            for xx in range(o['x'], o['x'] + w): tgt[(xx, yy)] = i
reocc()
flat = lambda x, y, w, h, e: all(0 <= xx < W and 0 <= yy < H and not isW(xx, yy) and E(xx, yy) == e for yy in range(y, y + h) for xx in range(x, x + w))
nid = [0]
stat = Counter()
def put(c, x, y, rot=0, on_path=False, tag=''):
    """Đặt món: nền phẳng = chân + 1 ô phải/dưới, không chồng đồ. on_path=False thì bỏ đường dưới chân."""
    w, h = sz(c, rot); e = E(x, y)
    if not flat(x, y, w + 1, h + 1, e): return False
    if any((xx, yy) in occ for yy in range(y, y + h) for xx in range(x, x + w)): return False
    if not isPath(c) and not on_path:
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                if (xx, yy) in pth: dead.add(pth.pop((xx, yy)))
    if isPath(c) and (x, y) in pth: return False
    nid[0] += 1
    objs.append({'id': 'aot5-%d' % nid[0], 'catalogId': c, 'x': x, 'y': y, 'rotation': rot, 'elevation': e})
    for yy in range(y, y + h):
        for xx in range(x, x + w): (pth if isPath(c) else occ)[(xx, yy)] = len(objs) - 1
    stat['them ' + (tag or c)] += 1
    return True
def kill(i, why):
    if i in dead: return
    dead.add(i); stat['bo ' + why] += 1
    o = objs[i]; w, h = sz(o['catalogId'], o.get('rotation', 0))
    tgt = pth if isPath(o['catalogId']) else occ
    for yy in range(o['y'], o['y'] + h):
        for xx in range(o['x'], o['x'] + w):
            if tgt.get((xx, yy)) == i: del tgt[(xx, yy)]
def swap(i, c):
    stat['%s -> %s' % (objs[i]['catalogId'], c)] += 1; objs[i]['catalogId'] = c

def find_aot4(cat):
    return [i for i, o in enumerate(objs) if o['id'].startswith('aot4-') and o['catalogId'] == cat and i not in dead]

# ---------- 1. Thay đồ dễ thương (cùng cỡ chân) ----------
SWAP = {'decoration-radiant-star-fence': 'outdoor-rustic-wooden-fence',
        'decoration-grainharvesters-golden-stalk-fence': 'outdoor-rustic-wooden-fence',
        'decoration-radiant-star-streetlamp': 'utility-laneway-iron-lantern',
        'decoration-stone-garden-pagoda-lantern': 'utility-laneway-iron-lantern',
        'decoration-radiant-star-camp-crate': 'decoration-wooden-trash-can',
        'furniture-radiant-star-camp-chair': 'furniture-laneway-iron-chair',
        'decoration-radiant-star-tent': 'decoration-golden-savanna-tent',
        'decoration-bazaar-castle-decoration': 'utility-peach-grove-master-wooden-dummy',
        'decoration-food-fair-sign': 'decoration-wooden-crossroads-signpost',
        'decoration-sunflower-well': 'decoration-leisurely-pause-octagonal-well',
        'furniture-radiant-star-camp-table': 'furniture-woodland-desk',
        'decoration-radiant-star-campfire': 'decoration-golden-savanna-campfire-fish-rack',
        'furniture-bazaar-stall': 'furniture-holiday-darkwood-stall'}
for i, o in enumerate(objs):
    if o['catalogId'] in SWAP: swap(i, SWAP[o['catalogId']])
# xe sao (1×1) → xe kéo gỗ 2×1 nếu đủ chỗ, không thì thùng gỗ
for i in find_aot4('decoration-radiant-star-camp-wagon'):
    o = objs[i]; x, y = o['x'], o['y']; kill(i, 'xe sao')
    put('furniture-harvest-cart', x, y, tag='xe keo go (thay xe sao)') or put('decoration-leisurely-pause-wooden-bucket', x, y, tag='thung go (thay xe sao)')
# khu Sasha: biển đèn Good Eats (2×1) + xe hội chợ (1×1) → xe kéo gỗ 2×1 + bảng gỗ chữ A
sign, cart = find_aot4('decoration-good-eats-lightbox-sign'), find_aot4('decoration-food-fair-cart')
if sign and cart:
    sx, sy = objs[sign[0]]['x'], objs[sign[0]]['y']; cx, cy = objs[cart[0]]['x'], objs[cart[0]]['y']
    kill(sign[0], 'bien den Good Eats'); kill(cart[0], 'xe hoi cho')
    put('furniture-harvest-cart', cx, cy, tag='xe keo go (khu Sasha)') or put('decoration-leisurely-pause-wooden-bucket', cx, cy)
    put('decoration-wooden-a-frame-chalkboard', sx + 1, sy, tag='bang go chu A') or put('decoration-wooden-a-frame-chalkboard', sx, sy, tag='bang go chu A')

# ---------- 2. Cây, hoa ----------
for i, o in enumerate(objs):
    if i in dead: continue
    c, r = o['catalogId'], ring(o['x'], o['y'])
    q = rnd.random()
    if c.startswith('flower') or c in ('plant-azalea', 'plant-gardenia'):
        if r in ('maria', 'out'):
            if q < 0.35: swap(i, 'greenery-autumn-reed-thicket')
            else: kill(i, 'hoa vung titan/ngoai')
        elif c in ('flower-rose', 'flower-dahlia', 'flower-daisy', 'plant-azalea'):
            if c == 'plant-azalea' and q < 0.35: swap(i, 'plant-gardenia')       # hồng → trắng
            elif c == 'flower-daisy' and q < 0.35: pass                           # giữ ít cúc trắng
            else: kill(i, 'hoa mau trong thanh')
        # lily, bellflower, gardenia (trắng) giữ
    elif c == 'greenery-verdant-guardian-topiary' or c == 'greenery-street-potted-plant':
        if r in ('sina', 'rose') and q < 0.4: swap(i, 'greenery-verdant-black-ceramic-planter')
        else: kill(i, 'cay cat tia / chau phố')
    elif c == 'tree-peach':
        swap(i, 'tree-welcoming-pine' if r in ('sina', 'rose') else 'tree-fir')
    elif c == 'tree-ginkgo':
        swap(i, 'tree-fir' if q < 0.6 else 'tree-dragonblood' if r == 'maria' else 'tree-welcoming-pine')
    elif c in ('tree-mango', 'tree-apple', 'tree-plum') and r in ('maria', 'out'):
        swap(i, 'tree-fir')
    elif c == 'tree-mango' and r == 'rose' and q < 0.5:
        swap(i, 'tree-welcoming-pine')

# ---------- 3. Đường ----------
for i, o in enumerate(objs):
    if i in dead: continue
    c = o['catalogId']
    if c == 'path-square-brick': swap(i, 'path-park-stone')
    elif c == 'path-seaside-wave' and E(o['x'], o['y']) >= 3: swap(i, 'path-park-stone')   # đỉnh tường Maria → lối tuần tra lát đá

# ---------- 4. Cổng vòm đá ở quận Rose + Sina (sát lối ra ngoài, phía trong quận) ----------
GATES = [(87, 35, 0), (87, 111, 0), (41, 75, 90), (133, 75, 90),      # quận Rose: bắc, nam, tây, đông
         (87, 49, 0), (87, 101, 0), (61, 75, 90), (113, 75, 90)]      # quận Sina
ng = 0
for x, y, rot in GATES:
    if put('decoration-stone-garden-square-gate-wall', x, y, rot, on_path=True, tag='cong vom da'): ng += 1
    else: stat['cong vom KHONG DAT DUOC %d,%d' % (x, y)] += 1

# ---------- 5. Làng đổ nát ở vùng titan ----------
def chunk(x, y): return (x + 15) // 13, (y + 23) // 13
def loads():
    L = Counter()
    for i, o in enumerate(objs):
        if i not in dead: L[chunk(o['x'], o['y'])] += load_of(o['catalogId'])
    return L
far_axis = lambda x, y: abs(x - CX) > 12 and abs(y - CY) > 12          # tránh 12 quận trên 2 trục
def ruin_ok(x, y, w, h):
    for yy in range(y - 1, y + h + 1):
        for xx in range(x - 1, x + w + 1):
            if not (0 <= xx < W and 0 <= yy < H) or isW(xx, yy) or E(xx, yy) != 0: return False
            if ring(xx, yy) != 'maria' or not far_axis(xx, yy): return False
            i = occ.get((xx, yy))
            if i is not None and not SOFT.match(objs[i]['catalogId']): return False
            if (xx, yy) in pth and objs[pth[(xx, yy)]]['catalogId'] not in ('path-overgrown-dirt', 'path-rustic-dirt'): return False
    return True
ruins = []
ITEMS = ['decoration-wooden-trash-can', 'decoration-leisurely-pause-wooden-bucket', 'decoration-stone-garden-mossy-rock',
         'greenery-autumn-reed-thicket', 'outdoor-rustic-wooden-fence']
cand = [(x, y) for y in range(H) for x in range(W) if ring(x, y) == 'maria' and far_axis(x, y) and E(x, y) == 0]
rnd.shuffle(cand)
for (x, y) in cand:
    if len(ruins) >= 18: break
    w, h = rnd.choice([(4, 3), (5, 3), (5, 4), (4, 4)])
    if any(abs(x - rx) < 9 and abs(y - ry) < 8 for rx, ry, _, _ in ruins): continue
    if not ruin_ok(x, y, w, h): continue
    for yy in range(y - 1, y + h + 1):                               # dọn cây trong nền + viền
        for xx in range(x - 1, x + w + 1):
            i = occ.get((xx, yy))
            if i is not None: kill(i, 'cay cho lang do')
    door = rnd.randrange(1, w - 1)
    for yy in range(y, y + h):
        for xx in range(x, x + w):
            edge = xx in (x, x + w - 1) or yy in (y, y + h - 1)
            corner = xx in (x, x + w - 1) and yy in (y, y + h - 1)
            if edge and not (yy == y + h - 1 and xx == x + door):        # chừa cửa ở cạnh nam
                if corner or rnd.random() < 0.6: put('outdoor-stone-garden-basic-wall', xx, yy, tag='tuong nha do')
                elif rnd.random() < 0.5: put('decoration-stone-garden-mossy-rock', xx, yy, tag='da vun')
            elif not edge or (yy == y + h - 1 and xx == x + door):
                if (xx, yy) not in pth and rnd.random() < 0.7: put('path-overgrown-dirt', xx, yy, tag='nen dat co moc')
    ix, iy = x + rnd.randrange(1, w - 1), y + rnd.randrange(1, h - 1)
    if (ix, iy) in pth: kill(pth[(ix, iy)], 'nen duoi do')
    put(rnd.choice(ITEMS), ix, iy, tag='do bo lai')
    if rnd.random() < 0.4: put('furniture-harvest-cart', x + w + 1, y + rnd.randrange(0, h), tag='xe keo bo lai')
    ruins.append((x, y, w, h))
# đường làng cỏ mọc nối các nền nhà gần nhau (≤ 22 ô)
for a in range(len(ruins)):
    for b in range(a + 1, len(ruins)):
        (x1, y1, w1, h1), (x2, y2, w2, h2) = ruins[a], ruins[b]
        p1, p2 = (x1 + w1 // 2, y1 + h1), (x2 + w2 // 2, y2 + h2)
        d = math.hypot(p2[0] - p1[0], p2[1] - p1[1])
        if d > 22: continue
        for k in range(int(d) + 1):
            xx = round(p1[0] + (p2[0] - p1[0]) * k / max(d, 1)); yy = round(p1[1] + (p2[1] - p1[1]) * k / max(d, 1))
            if not (0 <= xx < W and 0 <= yy < H) or E(xx, yy) != 0 or ring(xx, yy) != 'maria' or isW(xx, yy): continue
            i = occ.get((xx, yy))
            if i is not None:
                if SOFT.match(objs[i]['catalogId']) and objs[i]['catalogId'].startswith(('flower', 'plant', 'greenery')): kill(i, 'co tren duong lang')
                else: continue
            if (xx, yy) not in pth: put('path-overgrown-dirt', xx, yy, tag='duong lang co moc')

# ---------- 6. Tải: khu nào quá 9.500 thì tỉa cây ----------
L = loads(); trimmed = 0
for k, v in sorted(L.items()):
    if v <= 9500: continue
    for i, o in enumerate(objs):
        if v <= 9500: break
        if i in dead or chunk(o['x'], o['y']) != k or not o['catalogId'].startswith('tree'): continue
        kill(i, 'tia cay vi tai'); v -= load_of(o['catalogId']); trimmed += 1
L = loads()

# ---------- ghi ----------
def rle(a):
    out, p, n = [], a[0], 1
    for v in a[1:]:
        if v == p: n += 1
        else: out.append('%d*%s' % (n, p) if n > 1 else p); p, n = v, 1
    out.append('%d*%s' % (n, p) if n > 1 else p); return ','.join(out)
final = [o for i, o in enumerate(objs) if i not in dead]
j['cells'] = rle(cells); j['objects'] = final
for k in ('history', 'manifest'): j.pop(k, None)
json.dump(j, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('lang do: %d nen nha %s' % (len(ruins), ruins))
print('cong vom: %d/8 | tia cay vi tai: %d | tong %d mon (truoc %d) | tai cao nhat %s' % (ng, trimmed, len(final), len(j_objs := json.load(open(src, encoding="utf-8"))['objects']), L.most_common(4)))
for k, v in sorted(stat.items()): print('  %-70s %d' % (k, v))
