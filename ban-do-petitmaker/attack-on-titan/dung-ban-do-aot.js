// Dựng bản đồ phác thảo "Toà thành 3 vòng tường" (ý từ Attack on Titan) trên petitmaker.cc — đảo Taffeh. Bản 3 (16/12/2026).
// Cách dùng: mở https://petitmaker.cc, F12 → Console, dán cả file, Enter. Trang tự tải lại → đóng hộp "Choose how the map starts"
// (nút X) → "Resume session" → nếu hiện "Repair this map" thì chọn "Repair automatically".
// CẢNH BÁO: ghi đè bản đồ đang mở trong petitmaker (autosave). Muốn giữ bản cũ thì Export trước.
//
// Luật núi (game + petitmaker): ô cao N >= 4 cần cả 8 ô quanh nó cao >= N-3 → cứ 3 tầng phải lùi vào 1 ô; tối đa 8 tầng.
//   Tường cao 3 (Maria) dựng đứng được, mỏng 2 ô. Rose cao 4 dày 3, Sina cao 6 dày 4: mặt ngoài 3 rồi lùi vào.
// Món nào cũng cần nền phẳng = chân món + 1 ô phải/dưới (lưới đồ lệch nửa ô). Nhà còn phải cách món khác 1 ô; mỗi loại nhà 1 cái.
(async () => {
  // ---------- hình đảo Taffeh + kích thước / tải của từng món (lấy từ mã petitmaker) ----------
  const js = [...new Set(performance.getEntriesByType('resource').map((e) => e.name).filter((n) => /\/assets\/.*\.js$/.test(n)))];
  let Z = null; const SZ = {}, LV = {};
  for (const u of js) {
    const t = await (await fetch(u)).text();
    const i = t.indexOf('`tafa`,'); if (i >= 0 && !Z) { const a = t.indexOf('=[[', i) + 1; Z = JSON.parse(t.slice(a, t.indexOf(']]', a) + 2)); }
    if (/catalog-/.test(u)) for (const m of t.matchAll(/\{id:`([a-z0-9-]+)`,category:[^]*?width:(\d+),height:(\d+),loadValue:(\d+)/g)) { SZ[m[1]] = [+m[2], +m[3]]; LV[m[1]] = +m[4]; }
  }
  const W = 169, H = 140, I = (x, y) => y * W + x;
  const grass = (x, y) => Z[y]?.[x] === 2, land = (x, y) => [1, 2, 4].includes(Z[y]?.[x]);

  // ---------- 1. Đất ----------
  // Tâm đặt gần sân Nhà hàng xóm (kinh đô). Vòng hình trứng: phía bắc (ryN) rộng hơn phía nam (ryS) vì đảo còn nhiều chỗ ở bắc.
  // h = độ cao sống tường (tầng game = h+1), th = dày, base = nền trong cổng/quận, L = quận lồi ra bao xa, hw = nửa bề ngang quận.
  const CX = 88, CY = 76, DWALL = 3, DTH = 2; // tường bao quận: cao 3, dày 2 (dựng đứng được)
  const WALLS = [
    { name: 'Maria', rx: 53, ryN: 52, ryS: 40, h: 3, th: 2, base: 0, L: 8, hw: 7 },
    { name: 'Rose', rx: 40, ryN: 34, ryS: 30, h: 4, th: 3, base: 0, L: 8, hw: 6 },
    { name: 'Sina', rx: 20, ryN: 20, ryS: 20, h: 6, th: 4, base: 1, L: 8, hw: 5 },
  ];
  const DIRS = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
  const radial = (x, y, w) => { const dx = x + 0.5 - CX, dy = y + 0.5 - CY, ry = dy < 0 ? w.ryN : w.ryS, p = Math.hypot(dx, dy), e = Math.hypot(dx / w.rx, dy / ry); return e === 0 ? -1e9 : p * (1 - 1 / e); };
  const shape = (a, b, L, hw) => a >= 0 && (a <= L - hw ? Math.abs(b) < hw : Math.hypot(a - (L - hw), b) < hw); // chữ nhật đầu tròn
  const onAxis = (x, y) => Math.abs(x - CX) <= 1 || Math.abs(y - CY) <= 1; // lối cổng rộng 3 ô
  const LAKES = [[138, 14, 9, 5], [30, 14, 8, 5], [140, 120, 7, 4], [32, 120, 8, 4]]; // hồ ở 4 góc đảo (ngoài tường)
  const elev = new Array(W * H).fill(0), water = new Array(W * H).fill(false), kind = new Array(W * H).fill('');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!grass(x, y)) continue;
    const i = I(x, y);
    let e = 0, k = 'out';
    if (radial(x, y, WALLS[2]) < 0) { e = 1; k = 'sina'; } else if (radial(x, y, WALLS[1]) < 0) k = 'rose'; else if (radial(x, y, WALLS[0]) < 0) k = 'maria';
    for (const w of WALLS) {
      const d = radial(x, y, w);
      for (const dn in DIRS) {
        const [ux, uy] = DIRS[dn], px = CX + ux * w.rx, py = CY + uy * (uy < 0 ? w.ryN : w.ryS);
        const vx = x + 0.5 - px, vy = y + 0.5 - py, a = vx * ux + vy * uy, b = vx * -uy + vy * ux;
        if (d >= w.th && shape(a, b, w.L, w.hw)) { k = 'dist-' + w.name + '-' + dn; e = w.base; }
        else if (d >= 0 && shape(a, b, w.L + DTH, w.hw + DTH)) { if (onAxis(x, y)) { k = 'gate-' + w.name; e = w.base; } else { k = 'dwall-' + w.name; e = DWALL; } }
      }
      if (d >= 0 && d < w.th) { if (onAxis(x, y)) { k = 'gate-' + w.name; e = w.base; } else { k = 'wall-' + w.name; e = w.h; } }
    }
    if (k === 'out') for (const [lx, ly, lrx, lry] of LAKES) if (Math.hypot((x + 0.5 - lx) / lrx, (y + 0.5 - ly) / lry) < 1) { water[i] = true; k = 'lake'; }
    elev[i] = e; kind[i] = k;
  }
  for (let y = 64; y <= 91; y++) for (let x = 79; x <= 99; x++) { elev[I(x, y)] = 1; kind[I(x, y)] = 'plaza'; } // sân Nhà hàng xóm
  // Luật núi: hạ dần ô nào thiếu đế (petitmaker cũng sẽ tự hạ, làm trước cho biết kết quả)
  let lowered = 0;
  for (let pass = 0, changed = true; changed && pass < 20; pass++) {
    changed = false;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = I(x, y), e = elev[i]; if (e < 4 || water[i]) continue;
      let ok = true;
      for (let yy = y - 1; yy <= y + 1 && ok; yy++) for (let xx = x - 1; xx <= x + 1; xx++) { const j = I(xx, yy); if (xx < 0 || yy < 0 || xx >= W || yy >= H || water[j] || elev[j] < e - 3) { ok = false; break; } }
      if (!ok) { elev[i] = e - 1; lowered++; changed = true; }
    }
  }
  // Cổng nam tường Maria bị phá: tường thủng một đoạn rộng 11 ô, còn lại gò đá vụn
  let seedT = 5; const rndT = () => { seedT = (seedT * 1103515245 + 12345) & 0x7fffffff; return seedT / 0x7fffffff; };
  for (let y = CY; y < H; y++) for (let x = CX - 5; x <= CX + 5; x++) {
    const i = I(x, y), k = kind[i];
    if (k === 'wall-Maria' || k === 'gate-Maria' || (k === 'dwall-Maria' && y >= CY + WALLS[0].ryS + 5)) { kind[i] = 'rubble'; elev[i] = rndT() < 0.35 ? 1 : 0; }
  }
  // Lối lên đỉnh tường Maria: đắp 2 bậc đất (tầng 3, tầng 2) sát mặt tường + 3 cầu thang rêu, mỗi cái lên 1 tầng
  const STAIRS = [], stairInfo = [];
  const tryStair = (g, side, off) => {
    const [ux, uy] = DIRS[g], vx = Math.abs(uy), vy = Math.abs(ux), zone = side === 'in' ? 'maria' : 'out';
    let k0 = -1, k1 = -1;
    for (let k = 0; k < 90; k++) { const x = CX + vx * off + ux * k, y = CY + vy * off + uy * k; if (x < 0 || y < 0 || x >= W || y >= H) break; if (kind[I(x, y)] === 'wall-Maria') { if (k0 < 0) k0 = k; k1 = k; } else if (k0 >= 0) break; }
    if (k0 < 0) return false;
    const dx = side === 'in' ? -ux : ux, dy = side === 'in' ? -uy : uy, ks = side === 'in' ? k0 : k1;
    if (dx + dy < 0) return false; // chỉ làm cầu thang đi xuống về hướng nam / đông: kiểu này petitmaker nhận đúng chỗ
    const P = (s, l) => [CX + vx * (off + l) + ux * ks + dx * s, CY + vy * (off + l) + uy * ks + dy * s];
    for (let l = 0; l <= 1; l++) { const [x, y] = P(0, l); if (kind[I(x, y)] !== 'wall-Maria' || elev[I(x, y)] !== 3) return false; }
    for (let s = 1; s <= 11; s++) for (let l = -1; l <= 2; l++) { const [x, y] = P(s, l); if (x < 0 || y < 0 || x >= W || y >= H || kind[I(x, y)] !== zone || water[I(x, y)]) return false; }
    for (let s = 1; s <= 10; s++) for (let l = -1; l <= 2; l++) { const [x, y] = P(s, l); kind[I(x, y)] = 'stair'; elev[I(x, y)] = s <= 4 ? 2 : s <= 8 ? 1 : 0; }
    // cầu thang rộng 2 ô chạm 3 ô đất theo bề ngang (lệch nửa ô) → đắp phẳng đỉnh tường 4 ô ngay đầu cầu thang
    for (let l = -1; l <= 2; l++) { const [x, y] = P(0, l); kind[I(x, y)] = 'wall-Maria'; elev[I(x, y)] = 3; }
    const rot = dy === 1 ? 0 : 90; // mỗi cầu thang phủ 1 ô tầng trên + 2 ô tầng dưới
    for (const [st, e] of [[0, 3], [4, 2], [8, 1]]) {
      let ax = 1e9, ay = 1e9; for (let s = st; s <= st + 2; s++) for (let l = 0; l <= 1; l++) { const [x, y] = P(s, l); ax = Math.min(ax, x); ay = Math.min(ay, y); }
      STAIRS.push([ax, ay, rot, e]);
    }
    stairInfo.push(g + (side === 'in' ? ' trong' : ' ngoài'));
    return true;
  };
  for (const g of ['N', 'S', 'E', 'W']) outer: for (const side of ['in', 'out']) for (const off of [12, -12, 15, -15, 18, -18]) if (tryStair(g, side, off)) break outer;
  const cells = elev.map((e, i) => (water[i] ? 't2:' + e : e > 0 ? 't1:' + e : '_'));

  // ---------- 2. Đồ ----------
  const E = (x, y) => elev[I(x, y)], K = (x, y) => kind[I(x, y)] || '', isW = (x, y) => water[I(x, y)];
  const occ = new Uint8Array(W * H), objs = []; let id = 0, seed = 21;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const sz = (c) => SZ[c] || [1, 1];
  // lưới đồ lệch nửa ô so với lưới đất → món nào cũng cần nền phẳng = chân món + 1 ô bên phải và dưới (không nước, không tường)
  const free = (x, y, w, h) => { for (let yy = y; yy <= y + h; yy++) for (let xx = x; xx <= x + w; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H || isW(xx, yy) || !land(xx, yy) || E(xx, yy) !== E(x, y) || K(xx, yy).includes('wall')) return false; if (xx < x + w && yy < y + h && occ[I(xx, yy)]) return false; } return true; };
  const mark = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) occ[I(xx, yy)] = 1; };
  const put = (c, x, y, rot = 0, pad = 0) => {
    let [w, h] = sz(c); if (rot % 180) [w, h] = [h, w];
    const roomy = free(x - pad, y - pad, w + 2 * pad, h + 2 * pad);
    if (!roomy && c.startsWith('building')) return false; // nhà cần 1 ô trống quanh
    if (!free(x, y, w, h)) return false;
    mark(x - pad, y - pad, w + 2 * pad, h + 2 * pad); objs.push({ id: 'aot' + (id++).toString(36), catalogId: c, x, y, rotation: rot, elevation: E(x, y) }); return true;
  };
  const ramp = (x, y, rot, e, w, h, c = 'ramp-retro-steps') => { mark(x - 1, y - 1, w + 2, h + 2); /* chừa 1 ô quanh cầu thang (đặt lệch nửa ô) */ objs.push({ id: 'aot' + (id++).toString(36), catalogId: c, x, y, rotation: rot, elevation: e }); };
  const zoneOf = (k) => (k === 'sina' || k === 'plaza' || k.endsWith('Sina') || k.includes('Sina-') ? 'sina' : k === 'rose' || k.includes('Rose') ? 'rose' : 'wild');

  // cầu thang: từ nền kinh đô (tầng 2) đi qua cổng + quận Sina rồi xuống vòng Rose
  let t = CY; while (E(CX, t - 1) >= 1) t--; ramp(CX - 1, t - 3, 180, 1, 2, 3);
  let b = CY; while (E(CX, b + 1) >= 1) b++; ramp(CX - 1, b, 0, 1, 2, 3);
  let r = CX; while (E(r + 1, CY) >= 1) r++; ramp(r, CY - 1, 90, 1, 3, 2);
  let l = CX; while (E(l - 1, CY) >= 1) l--; ramp(l - 3, CY - 1, 270, 1, 3, 2);
  // cầu thang rêu lên đỉnh tường Maria; giữ trống cả bậc đất cho khỏi mọc cây
  for (const [x, y, rot, e] of STAIRS) ramp(x, y, rot, e, rot % 180 ? 3 : 2, rot % 180 ? 2 : 3, 'ramp-moss-ramp');
  for (let i = 0; i < W * H; i++) if (kind[i] === 'stair') occ[i] = 1;
  // 2 trục đường xuyên 12 cổng: gạch trong Sina, đá trong Rose, đường đất cỏ mọc ở vùng titan
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!onAxis(x, y)) continue; const k = K(x, y);
    if (!k || k === 'plaza' || k === 'out' || k === 'lake' || k.includes('wall') || occ[I(x, y)]) continue;
    const z = zoneOf(k); put(z === 'sina' ? 'path-square-brick' : z === 'rose' ? 'path-cobblestone' : 'path-overgrown-dirt', x, y);
  }

  // 12 nhà: 4 trong kinh đô Sina, 8 trong vòng Rose (vùng Maria đã bị titan chiếm)
  const near = (c, nx, ny, zone) => { const [w, h] = sz(c); for (let rr = 0; rr <= 26; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue; const x = nx + dx, y = ny + dy; let ok = true;
    for (let yy = y; yy < y + h && ok; yy++) for (let xx = x; xx < x + w; xx++) if (!zone(K(xx, yy))) { ok = false; break; }
    if (ok && put(c, x, y, 0, 1)) return true; } return false; };
  const placed = [], missed = [];
  const house = (c, x, y, zone) => (near(c, x, y, zone) ? placed : missed).push(c.slice(9));
  const inSina = (k) => k === 'sina', inRose = (k) => k === 'rose' || k.startsWith('dist-Rose');
  house('building-myhouse', 70, 64, inSina); house('building-pine-cabin', 70, 82, inSina);
  house('building-peach-cabin', 102, 64, inSina); house('building-orchard-cabin', 102, 82, inSina);
  [['building-forest-cabin', 54, 62], ['building-plush-cabin', 54, 88], ['building-boat-cabin', 120, 62], ['building-fluorite-cabin', 120, 88],
   ['building-sunset-cabin', 72, 46], ['building-starbay-cabin', 104, 46], ['building-bamboo-cabin', 64, 98], ['building-wave-cabin', 110, 98]]
    .forEach(([c, x, y]) => house(c, x, y, inRose));

  // doanh trại trong vòng Rose: bãi tập đất có rào, lều, bù nhìn tập võ, giá vũ khí, lửa trại, thùng đồ
  const findRect = (w, h, nx, ny, ok) => { for (let rr = 0; rr <= 40; rr++) for (let dy = -rr; dy <= rr; dy++) for (let dx = -rr; dx <= rr; dx++) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) !== rr) continue; const x = nx + dx, y = ny + dy; let good = true;
    for (let yy = y; yy <= y + h && good; yy++) for (let xx = x; xx <= x + w; xx++) if (!ok(K(xx, yy)) || occ[I(xx, yy)] || E(xx, yy) !== 0) { good = false; break; }
    if (good) return [x, y]; } return null; };
  let camp = null; for (const [nx, ny] of [[56, 68], [118, 68], [62, 54], [112, 54], [60, 96], [116, 96]]) if ((camp = findRect(10, 7, nx, ny, (k) => k === 'rose'))) break;
  if (camp) {
    const [cx, cy] = camp, ix = cx + 1, iy = cy + 1; // rào 10×7, trong rào 8×5
    put('decoration-radiant-star-tent', ix, iy); put('decoration-golden-savanna-tent', ix + 3, iy);
    put('furniture-heirloom-weapon-rack', ix + 6, iy); put('decoration-radiant-star-camp-crate', ix + 7, iy + 1);
    for (const d of [0, 2, 4]) put('utility-peach-grove-master-wooden-dummy', ix + d, iy + 3);
    put('decoration-wildwood-bonfire', ix + 6, iy + 3);
    for (let xx = cx; xx < cx + 10; xx++) { put('outdoor-rustic-wooden-fence', xx, cy); if (Math.abs(xx - cx - 4.5) > 1) put('outdoor-rustic-wooden-fence', xx, cy + 6); }
    for (let yy = cy + 1; yy < cy + 6; yy++) { put('outdoor-rustic-wooden-fence', cx, yy); put('outdoor-rustic-wooden-fence', cx + 9, yy); }
    for (let yy = iy; yy < cy + 6; yy++) for (let xx = ix; xx < cx + 9; xx++) if (!occ[I(xx, yy)]) put('path-rustic-dirt', xx, yy);
  }
  // cổng vỡ: đá rêu, mảnh tường đá, non bộ đổ nát, cỏ mọc
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (K(x, y) !== 'rubble' || occ[I(x, y)]) continue; const q = rnd();
    put(q < 0.2 ? 'decoration-stone-garden-mossy-rock' : q < 0.35 ? 'outdoor-stone-garden-basic-wall' : q < 0.4 ? 'decoration-stone-garden-rockery' : q < 0.5 ? 'greenery-autumn-reed-thicket' : 'path-overgrown-dirt', x, y);
  }
  // đèn canh trên đỉnh tường Rose, Sina và tường quận của chúng (ô 2×2 phẳng, cách nhau ≥ 8 ô)
  const lamps = [];
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) {
    if (!/^d?wall-(Rose|Sina)$/.test(K(x, y))) continue; const e = E(x, y);
    if (e < 3 || E(x + 1, y) !== e || E(x, y + 1) !== e || E(x + 1, y + 1) !== e || occ[I(x, y)] || lamps.some(([a, c]) => Math.hypot(a - x, c - y) < 8)) continue;
    lamps.push([x, y]); mark(x, y, 1, 1); objs.push({ id: 'aot' + (id++).toString(36), catalogId: 'decoration-stone-garden-pagoda-lantern', x, y, rotation: 0, elevation: e });
  }

  // quận: Sina + Rose là phố chợ (đá, sạp, đèn); quận Maria là phế tích (đường cỏ mọc, đá rêu, cây mọc lại)
  const stalls = ['furniture-food-stall', 'furniture-bazaar-stall', 'furniture-holiday-darkwood-stall', 'decoration-grainharvesters-wheat-barrel', 'furniture-harvest-cart'];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = K(x, y); if (!k.startsWith('dist') || occ[I(x, y)] || isW(x, y)) continue;
    if (k.startsWith('dist-Maria')) { const q = rnd(); if (q < 0.12) put(q < 0.06 ? 'tree-fir' : 'tree-dragonblood', x, y); else if (q < 0.2) put('decoration-stone-garden-mossy-rock', x, y); else if (q < 0.25) put('outdoor-stone-garden-basic-wall', x, y); else if (q < 0.75) put('path-overgrown-dirt', x, y); continue; }
    if ((x * 7 + y * 3) % 19 === 0) put(stalls[(x + y) % stalls.length], x, y);
    if (!occ[I(x, y)]) put((x + y) % 8 === 0 ? 'utility-laneway-iron-lantern' : 'path-cobblestone', x, y);
  }
  // kinh đô Sina: viền gạch quanh sân, đèn, giếng, vườn hoa + cây cắt tỉa
  for (let y = 56; y <= 96; y++) for (let x = 66; x <= 110; x++) if (K(x, y) === 'sina' && (x === 77 || x === 78 || x === 100 || x === 101 || y === 62 || y === 63 || y === 92 || y === 93)) put('path-square-brick', x, y);
  for (const [x, y] of [[76, 60], [102, 60], [76, 94], [102, 94], [80, 58], [98, 58]]) put('decoration-laneway-streetlamp', x, y);
  put('decoration-leisurely-pause-octagonal-well', 82, 59); put('decoration-sunflower-well', 94, 59);
  for (let i = 0; i < 900; i++) { const x = 66 + Math.floor(rnd() * 46), y = 55 + Math.floor(rnd() * 43); if (K(x, y) !== 'sina') continue; const q = rnd(); put(q < 0.4 ? ['flower-rose', 'flower-lily', 'flower-dahlia', 'flower-bellflower'][i % 4] : q < 0.6 ? 'greenery-verdant-guardian-topiary' : q < 0.8 ? 'tree-plum' : 'plant-gardenia', x, y, 0, 1); }

  // vòng Rose: ruộng nhỏ, cối xay, vườn táo, rào, hoa
  let fields = 0;
  for (let i = 0; i < 400 && fields < 12; i++) {
    const x = 46 + Math.floor(rnd() * 84), y = 40 + Math.floor(rnd() * 68);
    let ok = true; for (let yy = y - 1; yy <= y + 3 && ok; yy++) for (let xx = x - 1; xx <= x + 6; xx++) if (K(xx, yy) !== 'rose' || occ[I(xx, yy)]) { ok = false; break; }
    if (!ok) continue; fields++;
    for (let yy = y; yy < y + 3; yy++) for (let xx = x; xx < x + 6; xx++) put('path-tilled-soil', xx, yy);
    for (let xx = x - 1; xx <= x + 6; xx++) put('decoration-grainharvesters-golden-stalk-fence', xx, y - 1);
    put(rnd() < 0.5 ? 'decoration-grainharvesters-haystacks' : 'decoration-farm-scarecrow', x + 6, y + 1);
  }
  for (const [x, y] of [[60, 50], [116, 50], [56, 100], [120, 100]]) near('decoration-wheatfield-windmill', x, y, (k) => k === 'rose');
  for (let i = 0; i < 1400; i++) { const x = 44 + Math.floor(rnd() * 90), y = 38 + Math.floor(rnd() * 72); if (K(x, y) !== 'rose') continue; const q = rnd(); put(q < 0.35 ? ['tree-apple', 'tree-peach', 'tree-plum', 'tree-mango'][i % 4] : q < 0.5 ? 'plant-azalea' : q < 0.65 ? 'flower-daisy' : q < 0.8 ? 'outdoor-rustic-wooden-fence' : q < 0.9 ? 'greenery-street-potted-plant' : 'decoration-grainharvesters-wheat-barrel', x, y, 0, q < 0.35 ? 1 : 0); }

  // vùng titan (giữa Maria và Rose): rừng sẫm màu, lá đỏ vàng, lau sậy — trông hoang. Ngoài tường: rừng thông xanh
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = K(x, y); if (k !== 'maria' && k !== 'out') continue;
    if (k === 'maria') { if (rnd() < 0.45) { const q = rnd(); put(q < 0.35 ? 'tree-fir' : q < 0.55 ? 'tree-dragonblood' : q < 0.72 ? 'tree-ginkgo' : q < 0.84 ? 'greenery-autumn-reed-thicket' : q < 0.93 ? 'tree-baobab' : 'decoration-stone-garden-mossy-rock', x, y, 0, 1); } }
    else if (rnd() < 0.3) { const q = rnd(); put(q < 0.45 ? 'tree-fir' : q < 0.75 ? 'tree-welcoming-pine' : q < 0.92 ? 'tree-baobab' : 'decoration-stone-garden-mossy-rock', x, y, 0, 1); }
  }

  // ---------- 3. Tỉa cho mỗi khu 13×13 không quá 9.000 tải ----------
  const chunk = (o) => Math.floor((o.x + 15) / 13) + ',' + Math.floor((o.y + 23) / 13);
  const load = {}; for (const o of objs) load[chunk(o)] = (load[chunk(o)] || 0) + (LV[o.catalogId] ?? 100);
  let cut = 0;
  for (let i = objs.length - 1; i >= 0; i--) { const o = objs[i], k = chunk(o); if (load[k] > 9000 && /^(tree|plant|flower|greenery|decoration-stone-garden-mossy)/.test(o.catalogId)) { load[k] -= LV[o.catalogId] ?? 100; objs.splice(i, 1); cut++; } }

  // ---------- 4. Ghi vào petitmaker ----------
  const rle = (a) => { const o = []; let p = a[0], n = 1; for (let i = 1; i < a.length; i++) { if (a[i] === p) n++; else { o.push(n > 1 ? n + '*' + p : p); p = a[i]; n = 1; } } o.push(n > 1 ? n + '*' + p : p); return o.join(','); };
  const save = { version: 3, templateId: 'tafa', cells: rle(cells), objects: objs, metadata: { savedAt: new Date().toISOString() },
    provenance: { v: 1, ledger: [], session: { aiAnalysisUsed: false, aiWritesUsed: false, aiAcceptedCount: 0, proceduralRuns: 0, analysisOnlyCalls: 0, humanAfterAi: false, aiAfterHuman: false }, cells: [], objects: [] },
    camera: { view2d: { x: 0, y: -156, zoom: 0.07 } }, autosave: 1 };
  const tiers = {}; elev.forEach((e) => { if (e >= 3) tiers[e] = (tiers[e] || 0) + 1; });
  localStorage.setItem('petit-planet-autosave', JSON.stringify(save));
  const msg = 'Lối lên tường: ' + (stairInfo.join(', ') || 'không') + ' | doanh trại ' + (camp ? camp.join(',') : 'KHÔNG') + ' | đèn ' + lamps.length + ' | Đã dựng ' + objs.length + ' món, hạ ' + lowered + ' ô, tỉa ' + cut + ', tải cao nhất ' + Math.max(...Object.values(load)) + ', độ cao ' + JSON.stringify(tiers) + ', ruộng ' + fields + ' | nhà ' + placed.join(',') + ' | thiếu ' + (missed.join(',') || 'không');
  console.log(msg); setTimeout(() => location.reload(), 300); return msg;
})();
