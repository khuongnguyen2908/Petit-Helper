# Thay khu câu cá góc đông bắc bằng ICON PIXEL ĐÔI CÁNH (lấy ý huy hiệu Trinh sát đoàn) lát bằng ô đường 1×1:
#   - theo logo người dùng gửi: cánh trái xanh (Blue Board), cánh phải trắng đè lên (Classic Mosaic Brick),
#     lòng khiên xám nhạt (Cobblestone), viền khiên + chữ thập + khe lông xám đậm (Urban Asphalt)
#     (màu chọn theo ảnh vân đường của petitmaker: Classic Mosaic sáng nhất, Blue Board là đường xanh nhất)
#   - ô đường tải 0 trên petitmaker, cỡ 1×1, không xoay; nhưng vẫn cần nền phẳng thêm 1 ô phải + dưới như món khác
#   - san phẳng lại toàn bộ địa hình khu câu (mỏm núi, hồ, thác, sông) về tầng 1, bỏ đồ của khu câu (id aot6-*)
#   - quanh icon chừa 1 ô không cây, phần còn lại trồng lại cây thông như rừng ngoài tường Maria
# Mặt titan + đồi cây ở góc trên bên trái (tây bắc) → không đụng.
# Chạy: python -I lam-icon-trinh-sat.py <bản hồ câu.json> <bản trầm (trước khu câu).json> <bản ra.json> [ảnh xem trước.png]
import json, re, sys, math, random
from collections import Counter

W, H = 169, 140
src, before, dst = sys.argv[1], sys.argv[2], sys.argv[3]
preview = sys.argv[4] if len(sys.argv) > 4 else None
j = json.load(open(src, encoding='utf-8'))
here = __file__.rsplit('\\', 1)[0].rsplit('/', 1)[0] if ('\\' in __file__ or '/' in __file__) else '.'
Z = json.load(open(here + '/cong-cu/tafa-shape.json', encoding='utf-8'))   # 0 biển, 1/4 cát, 2 cỏ

def unrle(s):
    out = []
    for t in s.split(','):
        m = re.match(r'^(\d+)\*(.*)$', t)
        n, v = (int(m.group(1)), m.group(2)) if m else (1, t)
        out += [v] * n
    assert len(out) == W * H
    return out
cells = unrle(j['cells'])
cells_before = unrle(json.load(open(before, encoding='utf-8'))['cells'])
I = lambda x, y: y * W + x
isW = lambda x, y: cells[I(x, y)].startswith('t2')
def E(x, y):
    v = cells[I(x, y)]
    return int(v.split(':')[1]) if ':' in v else 0
def rect(x0, y0, x1, y1): return [(x, y) for y in range(y0, y1 + 1) for x in range(x0, x1 + 1)]

# ---------- 1. mẫu icon (29 × 36: khiên 27 ô + ngọn cánh lòi ra trên, lông bắt chéo lòi ra dưới) ----------
# Chia từ logo người dùng gửi (19/12): mỗi lông trong logo = 1 khối, lấy ô có ≥ 32% diện tích thuộc lông đó,
# 2 lông cùng màu chạm nhau thì bỏ ô yếu hơn để có khe; khe + viền lông + viền khiên + chữ thập = xám đậm.
# Code chia: cong-cu/chia-logo-pixel.py (logo không để trong kho).
#   B cánh xanh (trái)  W cánh trắng (phải, đè lên cánh xanh)  S lòng khiên  K viền/khe/chữ thập  O viền ngọn lòi ra ngoài khiên
PATTERN = """
...OBO.................OO....
...OBBO...............OWWO...
.KKKKBBKKKKKKKKKKKKKKKWWKKKK.
.KSKKBBBKSSSSSKSSSSSKWWWKKSK.
.KKBKKBBBKSSSSKSSSSKWWWKKWKK.
.KKBBBKBBKKSSSKSSSKKWWKKWWKK.
.KSKBBBKBKBKSSKSSKWKWKKWWWKK.
.KKKBBBBKKBBKSKSKWWKKWWWWKKK.
.KBBKKBBKKBBBKKKWWWKKWWWKWWK.
.KKBBBKKBBKBBBKKWWKWKWKKWWKK.
.KSKBBBKBBBKBKWKWKWWKKWWWKSK.
.KKBKBBKKKBBKWWKKWWWKKWWKKKK.
.KKBBKBKBBKKWWWKWWKKWKWKWWWK.
.KKBBBKKBBBWWWKKWKWWWKKWWWKK.
.KKKBBBKKBBWWKWKKWWWKKWWWKKK.
.KKBKKBKBKKKKWWKWWWKWKWWKKKK.
.KBBBKKKBBKKWWKKWKKWWKKKKWWK.
.KKBBBBKKBKWWKWKKWWWKSKWWWKK.
.KSKBBBKBKKWKWWKKWWKKKWWWKSK.
.KKBKKBKBBKKWWKWKKKWWKWWKKSK.
.KKBBBKKBBKWWKWWKKWWWKKKWWKK.
.KSKBBBKKKKWKWWKKWWKKKWWWKSK.
.KSSKKBKBBKKWWKWKWKKWKWWKSSK.
.KSKBBKKBBKWKKWKSKWWKSKKWKSK.
.KSKBBBBKKSKWWKSKWWWKKWWWKSK.
.KSSKBBBKBKWWKWKWKKKKWWKKSSK.
.KSSSKKKKBKKKWWKKWWWKKKSSSSK.
.KSSSKBBBKKWWKKKWWKKKWWKSSSK.
.KSSSKBBBBWKKWKWKKWKWWWKSSSK.
..KKSSKKKKKWWKKKWWWKKKKSKKK..
....KKKBBWWKKSKWKKKBBBKK.....
......KKKKKWWKKBBKBBBK.......
.......OOWWWKSKBBKBKOO.......
......OWWWOKKSKKKKOBBBO......
.....OWWOO...KK....OBBBO.....
......OO............OOO......
""".strip().split('\n')
G = [list(r.replace('O', '.')) for r in PATTERN]   # bỏ viền quanh ngọn lòi ra ngoài khiên: cỏ đã tách màu, lại vướng chân tường
IW, IH = len(G[0]), len(G)
assert all(len(r) == IW for r in G)
TILE = {'K': 'path-urban-asphalt', 'O': 'path-urban-asphalt', 'S': 'path-cobblestone',
        'W': 'path-classic-mosaic-brick', 'B': 'path-blue-board'}
print('\n'.join(''.join(r) for r in G))

# ---------- 2. san phẳng khu câu, bỏ đồ khu câu ----------
fish = [i for i in range(W * H) if cells[i] != cells_before[i]       # ô khu câu đã đổi
        or (cells[i].startswith('t2') and 116 <= i % W <= 162 and 2 <= i // W <= 30)]   # + nước góc ĐB (hồ dưới thác trùng ô hồ nhỏ cũ)
for i in fish: cells[i] = '_'
old_pond = [i for i in fish if cells_before[i].startswith('t2')]
assert all(Z[i // W][i % W] == 2 for i in fish)
objs = [o for o in j['objects'] if not o['id'].startswith('aot6-')]
removed_fish = len(j['objects']) - len(objs)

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

# ---------- 3. chọn chỗ: mọi ô có lát phải là cỏ tầng 1 (cả ô phải / dưới), không đụng đồ cứng (chân + 1 ô); gần giữa góc ĐB ----------
PCELLS = [(x, y) for y in range(IH) for x in range(IW) if G[y][x] != '.']
hard_occ = set()
for o in objs:
    if not SOFT.match(o['catalogId']): hard_occ.update(foot(o, 0 if o['catalogId'].startswith('path') else 1))
best = None
for y0 in range(0, 20):
    for x0 in range(95, W - IW):
        # ô đường cũng cần nền phẳng rộng hơn 1 ô sang phải + xuống dưới (Import 19/12: 2 ô sát chân tường Maria bị dời lên tường)
        if all(Z[y0 + y][x0 + x] == 2 and (x0 + x, y0 + y) not in hard_occ
               and all(cells[I(x0 + x + dx, y0 + y + dy)] == '_' for dx in (0, 1) for dy in (0, 1))
               for x, y in PCELLS):
            sc = (x0 + IW / 2 - 137) ** 2 + (y0 + IH / 2 - 24) ** 2
            if best is None or sc < best[0]: best = (sc, x0, y0)
assert best, 'không có chỗ trống đủ lớn'
_, X0, Y0 = best
B1 = {(X0 + x + dx, Y0 + y + dy) for x, y in PCELLS for dx in (-1, 0, 1) for dy in (-1, 0, 1)}   # ô lát + 1 ô quanh
keep, removed = [], Counter()
for o in objs:
    if any(p in B1 for p in foot(o, 1)):
        assert SOFT.match(o['catalogId']), o
        removed[o['catalogId']] += 1; continue
    keep.append(o)
objs = keep

nid, added = [0], Counter()
def new(c, x, y, e=0):
    nid[0] += 1
    objs.append({'id': 'aot7-%d' % nid[0], 'catalogId': c, 'x': x, 'y': y, 'rotation': 0, 'elevation': e})
    added[c] += 1
for y in range(IH):
    for x in range(IW):
        if G[y][x] != '.': new(TILE[G[y][x]], X0 + x, Y0 + y)

# ---------- 4. trồng lại rừng quanh icon (mật độ như rừng ngoài tường bên cạnh) ----------
occ = set()
for o in objs: occ.update(foot(o, 0))
def free_flat(x, y):
    return all(0 <= xx < W and 0 <= yy < H and Z[yy][xx] == 2 and not isW(xx, yy) and E(xx, yy) == 0 and (xx, yy) not in occ
               for xx, yy in ((x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)))
trees = {(o['x'], o['y']) for o in objs if o['catalogId'].startswith('tree')}
def ok_tree(x, y): return not any((x + dx, y + dy) in trees for dx in (-1, 0, 1) for dy in (-1, 0, 1))
REF = rect(100, 6, 112, 30)
ref_land = [p for p in REF if Z[p[1]][p[0]] == 2]
dens = sum(1 for p in ref_land if p in trees) / len(ref_land)
fixed = {(x + dx, y + dy) for x, y in B1 for dx in (-1, 0, 1) for dy in (-1, 0, 1)}
fishset = {(i % W, i // W) for i in fish}
zone = [p for p in rect(113, 1, 165, 33) if Z[p[1]][p[0]] == 2 and p not in fixed]
# chỉ trồng vào chỗ khu câu cũ / chỗ vừa dọn: ô trống quanh đó thưa hơn mật độ rừng bên cạnh
zone_land = len(zone)
need = round(dens * zone_land) - sum(1 for p in zone if p in trees)
rnd = random.Random(1912)
cand = [p for p in zone if p in fishset or any(abs(p[0] - x) <= 2 and abs(p[1] - y) <= 2 for x, y in fishset)]
cand += [p for p in zone if p not in cand]
rnd.shuffle(cand)
cand.sort(key=lambda p: 0 if (p in fishset) else 1)
KINDS = ['tree-fir'] * 6 + ['tree-welcoming-pine'] * 3 + ['tree-baobab'] * 2
planted = 0
for (x, y) in cand:
    if planted >= need: break
    if not free_flat(x, y) or not ok_tree(x, y): continue
    new(rnd.choice(KINDS), x, y); trees.add((x, y)); occ.add((x, y)); planted += 1

# ---------- 5. kiểm tra + ghi ----------
pos = Counter((o['x'], o['y']) for o in objs if o['catalogId'].startswith('path'))
assert max(pos.values()) == 1, 'trùng ô đường'
for o in objs:
    if o['id'].startswith('aot7-') and o['catalogId'].startswith('path'):
        assert Z[o['y']][o['x']] == 2 and cells[I(o['x'], o['y'])] == '_'
water = sum(1 for i in range(W * H) if cells[i].startswith('t2'))
print('icon đặt ở x %d…%d, y %d…%d (so tâm tường 88,76: x %+d…%+d, y %+d…%+d)' %
      (X0, X0 + IW - 1, Y0, Y0 + IH - 1, X0 - 88, X0 + IW - 1 - 88, Y0 - 76, Y0 + IH - 1 - 76))
print('san phẳng khu câu: %d ô (hồ nhỏ cũ %d ô nước không trả lại) | nước còn cả đảo: %d ô' % (len(fish), len(old_pond), water))
print('bỏ đồ khu câu:', removed_fish, '| bỏ thêm trong khung icon:', dict(removed))
print('mật độ cây rừng bên cạnh: %.3f / ô, trồng lại %d (cần %d)' % (dens, planted, need))
print('thêm:', dict(added), '=', sum(added.values()))

out, cur, n = [], None, 0
for v in cells:
    if v == cur: n += 1
    else:
        if cur is not None: out.append('%d*%s' % (n, cur) if n > 1 else cur)
        cur, n = v, 1
out.append('%d*%s' % (n, cur) if n > 1 else cur)
j['cells'] = ','.join(out); j['objects'] = objs
json.dump(j, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('ghi', dst, len(objs), 'món')

if preview:
    from PIL import Image, ImageDraw
    # màu trung bình ảnh vân đường của petitmaker
    pal = {'.': (120, 170, 100), 'S': (165, 165, 154), 'K': (106, 105, 111), 'O': (106, 105, 111), 'W': (204, 200, 192), 'B': (139, 164, 192)}
    S = 16; im = Image.new('RGB', (IW * S, IH * S)); d = ImageDraw.Draw(im)
    for y in range(IH):
        for x in range(IW): d.rectangle([x * S, y * S, x * S + S - 1, y * S + S - 1], fill=pal[G[y][x]])
    im.save(preview)
