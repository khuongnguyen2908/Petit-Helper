# Thêm "khu câu cá" vào góc đông bắc đảo AoT (ngoài tường Maria, thay hồ nhỏ góc đông bắc):
#   - Mỏm núi tầng 4 (t1:3) có HỒ NÚI 6×6 trên đỉnh (nước tầng 4 → Mountain Lake, cần tầng 3 trở lên)
#   - Lạch nước chảy ra mép mỏm → THÁC đổ xuống HỒ DƯỚI THÁC 6×6 ở tầng 1 (Waterfall Downstream)
#   - SÔNG rộng 3 ô, tách riêng, chảy về phía biển đông, dừng ở mép cỏ (River)
#     (petitmaker không cho vẽ nước trên cát: Import lần đầu bị Repair cắt khúc trên cát)
#   - 3 hồ góc còn lại (tầng 1, kín bờ) giữ làm Lowland Lake; biển quanh đảo = Coastal Waters
#   - Cầu thang 3 bậc (tầng 1 → 2 → 3 → 4) phía nam mỏm, theo kiểu chuỗi cầu thang rêu đã Import được ở tường bắc
# Luật cá lấy từ các trang hướng dẫn người chơi (12/2026), xem GOI-Y-TOA-THANH-3-VONG-TUONG.md mục "Khu câu cá".
# Mặt titan + đồi cây người dùng tự làm ở góc trên bên trái → khu này ở góc trên bên phải, không đụng.
# Chạy: python -I them-ho-cau-aot.py <bản vào.json> <bản ra.json>
import json, re, sys
from collections import Counter

W, H = 169, 140
src, dst = sys.argv[1], sys.argv[2]
j = json.load(open(src, encoding='utf-8'))
here = __file__.rsplit('\\', 1)[0].rsplit('/', 1)[0] if ('\\' in __file__ or '/' in __file__) else '.'
Z = json.load(open(here + '/cong-cu/tafa-shape.json', encoding='utf-8'))   # 0 biển, 1/4 cát, 2 cỏ

cells = []
for t in j['cells'].split(','):
    m = re.match(r'^(\d+)\*(.*)$', t)
    n, v = (int(m.group(1)), m.group(2)) if m else (1, t)
    cells += [v] * n
assert len(cells) == W * H
old_cells = list(cells)
I = lambda x, y: y * W + x
isW = lambda x, y: cells[I(x, y)].startswith('t2')
def E(x, y):
    v = cells[I(x, y)]
    return int(v.split(':')[1]) if ':' in v else 0
def setE(x, y, e): cells[I(x, y)] = 't1:%d' % e if e > 0 else '_'
def setWater(x, y, e): cells[I(x, y)] = 't2:%d' % e
def rect(x0, y0, x1, y1): return [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]

# ---------- 1. xoá hồ nhỏ góc đông bắc cũ ----------
old_pond = [(x, y) for (x, y) in rect(118, 4, 160, 26) if isW(x, y)]
for p in old_pond: setE(*p, 0)

# ---------- 2. địa hình ----------
PLATEAU = rect(119, 8, 131, 18)            # đỉnh mỏm tầng 4
LAKE = rect(121, 10, 126, 15)               # hồ núi 6×6
CHANNEL = rect(127, 12, 131, 13)            # lạch ra mép → thác ở cột 131
POOL = rect(132, 10, 137, 15)               # hồ dưới thác 6×6, tầng 1
TER2 = rect(121, 19, 128, 22)               # bậc tầng 3
TER1 = rect(122, 23, 127, 26)               # bậc tầng 2
for p in PLATEAU: setE(*p, 3)
for p in TER2: setE(*p, 2)
for p in TER1: setE(*p, 1)
for p in LAKE + CHANNEL: setWater(*p, 3)
for p in POOL: setWater(*p, 0)

def last_land(y):   # ô cỏ cuối hàng (nước chỉ vẽ được trên cỏ)
    x = W - 1
    while x > 0 and Z[y][x] != 2: x -= 1
    return x
RIVER = rect(134, 21, 145, 23)
for y in (19, 20, 21): RIVER += [(x, y) for x in range(143, last_land(y) + 1)]
RIVER = sorted(set(RIVER))
for p in RIVER: setWater(*p, 0)
assert all(Z[y][x] == 2 for (x, y) in LAKE + CHANNEL + POOL + RIVER), 'nước phải vẽ trên cỏ'
assert all(Z[y][x] == 2 for (x, y) in PLATEAU + TER1 + TER2), 'mỏm / bậc phải trên cỏ'

changed = {(i % W, i // W) for i in range(W * H) if cells[i] != old_cells[i]}

# ---------- 3. dọn đồ trên ô đổi địa hình (chân món + 1 ô phải/dưới) ----------
SOFT = re.compile(r'^(tree|plant|flower|greenery|decoration-stone-garden-mossy-rock)')
SZ2 = {'furniture-harvest-cart': (2, 1), 'furniture-woodland-desk': (2, 1)}
def sz(c, rot=0):
    if c.startswith('building'): w, h = (4, 5)
    elif c.startswith('ramp'): w, h = (2, 3)
    else: w, h = SZ2.get(c, (1, 1))
    return (h, w) if rot % 180 else (w, h)
def foot(o, pad=1):
    w, h = sz(o['catalogId'], o.get('rotation', 0))
    return rect(o['x'], o['y'], o['x'] + w - 1 + pad, o['y'] + h - 1 + pad)
objs = j['objects']
removed, hard = Counter(), []
keep = []
for o in objs:
    if any(p in changed for p in foot(o)):
        if SOFT.match(o['catalogId']): removed[o['catalogId']] += 1; continue
        hard.append(o)
    keep.append(o)
assert not hard, 'đụng đồ không phải cây / hoa: %s' % hard
objs = keep

occ = set()
for o in objs: occ.update(foot(o, 0))
def flat(x, y, w, h, e):
    return all(0 <= xx < W and 0 <= yy < H and Z[yy][xx] != 0 and not isW(xx, yy) and E(xx, yy) == e
               for yy in range(y, y + h) for xx in range(x, x + w))
nid, added, skipped = [0], Counter(), []
def put(c, x, y, rot=0, e=None, need_flat=True):
    w, h = sz(c, rot); e = E(x, y) if e is None else e
    if need_flat and not flat(x, y, w + 1, h + 1, e): skipped.append((c, x, y, 'nền')); return False
    if any(p in occ for p in rect(x, y, x + w - 1, y + h - 1)): skipped.append((c, x, y, 'chồng')); return False
    if c.startswith('tree') and any(o['catalogId'].startswith('tree') and abs(o['x'] - x) <= 1 and abs(o['y'] - y) <= 1
                                    for o in objs):    # cây có exclusionRadius 1: cách cây khác 1 ô
        skipped.append((c, x, y, 'sát cây')); return False
    nid[0] += 1
    objs.append({'id': 'aot6-%d' % nid[0], 'catalogId': c, 'x': x, 'y': y, 'rotation': rot, 'elevation': e})
    occ.update(rect(x, y, x + w - 1, y + h - 1)); added[c] += 1
    return True

# ---------- 4. cầu thang 3 bậc phía nam mỏm (y = hàng cuối tầng trên, elevation = tầng trên) ----------
for y, e in ((18, 3), (22, 2), (26, 1)):
    assert E(124, y) == e and E(124, y + 1) == e - 1
    nid[0] += 1
    objs.append({'id': 'aot6-%d' % nid[0], 'catalogId': 'ramp-moss-ramp', 'x': 124, 'y': y, 'rotation': 0, 'elevation': e})
    occ.update(rect(123, y - 1, 126, y + 3)); added['ramp-moss-ramp'] += 1   # chừa 1 ô quanh cầu thang

# ---------- 5. trang trí (gỗ, đá, sắt — hợp bối cảnh AoT) ----------
FIR, PINE, ROCK = 'tree-fir', 'tree-welcoming-pine', 'decoration-stone-garden-mossy-rock'
REED, LAMP = 'greenery-autumn-reed-thicket', 'utility-laneway-iron-lantern'
# đỉnh mỏm: thông ở góc, đá rêu bên hồ, đèn sắt đầu cầu thang
for x, y in ((119, 8), (129, 8), (119, 16), (129, 16)): put(FIR, x, y)
for x, y in ((124, 8), (119, 12), (127, 15)): put(ROCK, x, y)
put(LAMP, 122, 17); put(LAMP, 127, 17)
# bờ nam hồ dưới thác: chỗ ngồi câu
put('decoration-golden-savanna-campfire-fish-rack', 133, 17)
put('decoration-holiday-fishing-net-rack', 135, 17)
put('decoration-leisurely-pause-wooden-bucket', 137, 17)
put(LAMP, 139, 12); put(ROCK, 139, 15); put(ROCK, 138, 8)
# sông: lau sậy và đá dọc hai bờ, đá ở đầu nguồn
for x, y in ((132, 21), (132, 23)): put(ROCK, x, y)
for x in range(135, 143, 3): put(REED, x, 19)
for x in range(136, 146, 3): put(REED, x, 25)
for x in range(147, 154, 3): put(REED, x, 23)
for x in range(146, 152, 3): put(REED, x, 17)
for x, y in ((128, 27), (121, 27), (128, 29), (121, 29)):     # cột biển dưới chân cầu thang
    if put('decoration-wooden-crossroads-signpost', x, y): break
# trả lại vài cây thông quanh khu cho khỏi trống
for x, y in ((117, 10), (117, 15), (117, 21), (130, 21), (131, 25), (141, 9), (142, 13), (120, 27), (134, 27), (150, 27)):
    c = FIR if (x + y) % 3 else PINE
    any(put(c, x + dx, y + dy) for dx, dy in ((0, 0), (0, 1), (1, 0), (0, -1), (-1, 0), (1, 1), (0, 2), (2, 0)))

# ---------- 6. kiểm tra ----------
def comp(pts):
    s = set(pts); seen = set(); n = 0
    for p in s:
        if p in seen: continue
        n += 1; st = [p]; seen.add(p)
        while st:
            x, y = st.pop()
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in s and q not in seen: seen.add(q); st.append(q)
    return n
water = [(x, y) for y in range(H) for x in range(W) if isW(x, y)]
near = lambda pts: {(x + dx, y + dy) for (x, y) in pts for dx in (-1, 0, 1) for dy in (-1, 0, 1)}
assert not (near(RIVER) & set(POOL + LAKE + CHANNEL)), 'sông chạm hồ'
assert comp(LAKE + CHANNEL + POOL) == 1
print('xoá hồ cũ: %d ô nước' % len(old_pond))
print('ô đổi địa hình:', len(changed), '| nước cả đảo:', len(water), 'ô,', comp(water), 'khối (4 hồ góc cũ → 3 hồ + khu câu 2 khối)')
print('sông:', len(RIVER), 'ô, ra tới x =', max(x for x, _ in RIVER))
print('bỏ:', dict(removed), '=', sum(removed.values()))
print('thêm:', dict(added), '=', sum(added.values()))
print('không đặt được:', skipped)

out = []
cur, n = None, 0
for v in cells:
    if v == cur: n += 1
    else:
        if cur is not None: out.append('%d*%s' % (n, cur) if n > 1 else cur)
        cur, n = v, 1
out.append('%d*%s' % (n, cur) if n > 1 else cur)
j['cells'] = ','.join(out); j['objects'] = objs
json.dump(j, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ghi', dst, len(objs), 'món')
