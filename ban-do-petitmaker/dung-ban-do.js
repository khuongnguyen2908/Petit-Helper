// Dựng lại bản đồ "Phố biển Nhật + Ao cá 8 hồ" trên petitmaker.cc (đảo Taffeh, nền phẳng).
// Cách dùng: mở https://petitmaker.cc, F12 → Console, dán cả file, Enter. Trang tự tải lại → bấm "Resume session"
// → nếu hiện "Repair this map" thì chọn "Repair automatically" (petitmaker tự dời các món đặt chưa khớp).
// CẢNH BÁO: ghi đè bản đồ đang mở trong petitmaker (autosave). Muốn giữ bản cũ thì Export trước.
//
// Quy ước petitmaker (dò được 12/2026, bản 2.3.622):
//  - Lưới 169×140 ô. Ô đất: "_" = tầng 1; "t1:N" = đất cao N (Layer N+1 = tầng N+1 trong game); "t2:N" = nước ở mặt đất cao N.
//  - Đường, nhà, cây… là "objects" {catalogId, x, y, rotation (độ), elevation}. Đồ đặt trên lưới lệch nửa ô so với ô đất (như game).
//  - Cầu thang 2×3 (ramp-*): xuống phía nam rot 0, y = hàng cuối của tầng trên; xuống bắc rot 180, y = hàng đầu − 3;
//    xuống đông rot 90, x = cột cuối; xuống tây rot 270, x = cột đầu − 3; elevation = tầng trên.
//  - Giới hạn tải 10.000 mỗi khu 13×13 ô (cây 200–300, hoa 75, nhà 600, đường 0).
(async () => {
  // ---------- vùng đất của đảo Taffeh (lấy từ mã của petitmaker) ----------
  const runU = performance.getEntriesByType('resource').map((e) => e.name).find((n) => n.includes('/run-'));
  const T = await (await fetch(runU)).text();
  const iJ = T.indexOf('Jte={id:ev');
  const seg = T.slice(T.lastIndexOf('ev=`', iJ), iJ);
  const nv = seg.indexOf('nv=[');
  const Z = JSON.parse(seg.slice(nv + 3, seg.indexOf(']],', nv) + 2)); // 0 biển, 1/4 cát, 2 cỏ
  const W = 169, H = 140, I = (x, y) => y * W + x;
  const grass = (x, y) => Z[y]?.[x] === 2;
  const land = (x, y) => [1, 2, 4].includes(Z[y]?.[x]);
  const elev = new Array(W * H).fill(0), water = new Array(W * H).fill(false);

  // ---------- 1. Độ cao: bắc cao, nam thấp ----------
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!grass(x, y)) continue;
    let e = y <= 52 ? 2 : y <= 108 ? 1 : 0;                                         // tầng 3 / 2 / 1
    if (x >= 24 && x <= 68 && y <= 38 && !(x > 62 && y > 38 - (x - 62) * 2)) e = 3;  // sườn đồi đền
    if (x >= 31 && x <= 57 && y <= 24 && !(x > 53 && y > 24 - (x - 53))) e = 4;      // sân đền
    elev[I(x, y)] = e;
  }
  for (let y = 64; y <= 91; y++) for (let x = 79; x <= 99; x++) elev[I(x, y)] = 1;  // sân Nhà hàng xóm

  // ---------- 2. Khối ao cá 8 hồ 54×54 (góc trên phải) ----------
  const BX = 98, BY = 8, N = 54, fold = (k) => (k <= 27 ? k : 55 - k);
  const FALL = [[9, 15], [20, 35], [40, 46]];
  const edgeKind = (k) => { for (const [a, b] of FALL) if (k >= a && k <= b) return k === a || k === b ? 'cap' : 'fall'; return null; };
  const cornerTL = (c, r) => { if (c <= 7 && r <= 7 && c + r < 10) return false; return (r >= 2 && r <= 7 && c >= 2 && c <= 16) || (c >= 2 && c <= 7 && r >= 2 && r <= 16) || (c >= 8 && c <= 10 && r >= 8 && r <= 10 && c + r <= 18); };
  const wallTL = (c, r) => (r === 15 && c >= 18 && c <= 21) || (c === 21 && r >= 15 && r <= 18) || (c === 15 && r >= 18 && r <= 21) || (r === 21 && c >= 15 && c <= 18);
  const tAt = (c, r) => {
    if (r === 1 || r === N) return edgeKind(c);
    if (c === 1 || c === N) return edgeKind(r);
    if (((r >= 2 && r <= 7) || (r >= 48 && r <= 53)) && c >= 19 && c <= 36) return 'side';
    if (((c >= 2 && c <= 7) || (c >= 48 && c <= 53)) && r >= 19 && r <= 36) return 'side';
    const fc = fold(c), fr = fold(r);
    if (cornerTL(fc, fr)) return 'corner';
    if (wallTL(fc, fr)) return 'wall';
    return null;
  };
  for (let r = 1; r <= N; r++) for (let c = 1; c <= N; c++) {
    const i = I(BX + c - 1, BY + r - 1), k = tAt(c, r);
    if (k === 'side') { elev[i] = 1; water[i] = true; }
    else if (k === 'corner') { elev[i] = 2; water[i] = true; }
    else if (k === 'cap') elev[i] = 3;
    else if (k === 'fall') { elev[i] = 3; water[i] = true; }
    else if (k === 'wall') elev[i] = 4;
    else elev[i] = 2;
  }

  // ---------- 3. Suối từ chân đồi ra biển ----------
  for (let y = 10; y <= 127; y++) for (const x of [74, 75]) { if (y > 123 && Z[y][x] === 0) continue; water[I(x, y)] = true; }
  const cells = elev.map((e, i) => (water[i] ? 't2:' + e : e > 0 ? 't1:' + e : '_'));

  // ---------- đặt đồ ----------
  const E = (x, y) => elev[I(x, y)], isW = (x, y) => water[I(x, y)];
  const occ = new Uint8Array(W * H), objs = [];
  let id = 0, seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const free = (x, y, w, h) => {
    for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++)
      if (xx < 0 || yy < 0 || xx >= W || yy >= H || occ[I(xx, yy)] || isW(xx, yy) || !land(xx, yy) || E(xx, yy) !== E(x, y)) return false;
    return true;
  };
  const mark = (x, y, w, h) => { for (let yy = y; yy < y + h; yy++) for (let xx = x; xx < x + w; xx++) if (xx >= 0 && yy >= 0 && xx < W && yy < H) occ[I(xx, yy)] = 1; };
  const put = (cat, x, y, w = 1, h = 1, rot = 0, force = false) => {
    if (!force && !free(x, y, w, h)) return false;
    mark(x, y, w, h);
    objs.push({ id: 'jp' + (id++).toString(36), catalogId: cat, x, y, rotation: rot, elevation: E(x, y) });
    return true;
  };
  const rampS = (x, y, e) => { mark(x, y, 2, 3); objs.push({ id: 'jp' + (id++).toString(36), catalogId: 'ramp-park-steps', x, y, rotation: 0, elevation: e }); };
  const pathRect = (cat, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!isW(x, y) && land(x, y) && !occ[I(x, y)]) put(cat, x, y); };

  // cầu thang (đặt trước để đường tránh ra)
  for (const [y, e] of [[52, 2], [38, 3], [24, 4]]) { rampS(43, y, e); rampS(45, y, e); } // đường lên đền
  rampS(43, 108, 1); rampS(45, 108, 1);   // phố chợ → ven biển
  rampS(24, 108, 1); rampS(26, 108, 1);   // ga → bến
  rampS(88, 52, 2); rampS(90, 52, 2);     // công viên anh đào → phố
  rampS(114, 61, 2); rampS(135, 61, 2);   // khối ao cá → phố
  rampS(112, 108, 1); rampS(138, 108, 1); // phố đông → ven biển

  // Đền trên đồi
  put('building-bamboo-cabin', 42, 10, 4, 5);  // chính điện (thay bằng đồ đền của bạn)
  pathRect('path-garden-stone', 39, 15, 50, 18);
  for (const x of [38, 51]) for (const y of [12, 16]) put('decoration-stone-garden-pagoda-lantern', x, y);
  put('decoration-stone-garden-rockery', 33, 12, 2, 2); put('decoration-stone-garden-pond', 54, 12, 2, 1); put('decoration-bamboo-stream-water-feature', 53, 15);
  put('furniture-stone-garden-bench', 33, 18, 2, 1); put('furniture-stone-garden-bench', 53, 18, 2, 1);
  for (const [x, y] of [[34, 9], [36, 21], [52, 21], [55, 9], [32, 16]]) put('tree-plum', x, y);
  pathRect('path-garden-stone', 43, 19, 46, 52);  // sandō
  for (let y = 20; y <= 50; y += 4) { put('decoration-stone-garden-pagoda-lantern', 41, y); put('decoration-stone-garden-pagoda-lantern', 48, y); }
  put('decoration-stone-garden-square-gate-wall', 43, 53, 3, 1); // cổng (chưa có torii)
  put('decoration-stone-garden-square-gate-wall', 43, 36, 3, 1);
  for (let y = 8; y <= 51; y++) for (let x = 18; x <= 72; x++) {  // rừng: tre phía tây, thông, mận
    if (!grass(x, y) || E(x, y) < 2 || (x >= 39 && x <= 50) || (E(x, y) === 4 && y <= 20)) continue;
    if (rnd() < 0.2) {
      const r = rnd();
      const cat = x < 32 ? (r < 0.6 ? 'tree-bamboo' : 'tree-fir') : r < 0.45 ? 'tree-fir' : r < 0.8 ? 'tree-welcoming-pine' : r < 0.9 ? 'tree-plum' : 'plant-azalea';
      if (put(cat, x, y)) mark(x - 1, y - 1, 3, 3);
    }
  }

  // Công viên anh đào
  pathRect('path-garden-stone', 47, 45, 97, 46);
  pathRect('path-garden-stone', 88, 47, 91, 51);
  for (let x = 52; x <= 96; x += 6) { put('furniture-park-bench', x, 43, 2, 1); put('decoration-stone-garden-pagoda-lantern', x + 3, 47); }
  for (let y = 9; y <= 50; y += 3) for (let x = 70; x <= 97; x += 3) if (rnd() < 0.85) put('tree-peach', x + ((y / 3) % 2 ? 1 : 0), y);

  // Khối ao cá: sân 3×3, đường chữ thập, cây / hoa / bụi, luống hoa (gần đúng)
  const fx = (u) => BX + u - 1;
  for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) put('path-patterned-tile', fx(27 + a), BY + 26 + b);
  for (let d = 2; d <= 19; d++) for (const s of [1, -1]) { put('path-garden-stone', fx(27 + s * d), BY + 26); put('path-garden-stone', fx(27), BY + 26 + s * d); }
  for (const [d, k] of [[18, 'tree-plum'], [17, 'flower-daisy'], [16, 'plant-azalea'], [11, 'plant-azalea'], [10, 'flower-daisy'], [9, 'tree-plum']])
    for (const s of [1, -1]) { put(k, fx(27 + s * d), BY + 25); put(k, fx(27) - 1, BY + 26 + s * d); }
  for (const [x0, x1, y0, y1] of [[8, 13, 15, 16], [3, 4, 6, 14], [15, 16, 8, 13], [6, 14, 3, 4]])
    for (const sx of [1, -1]) for (const sy of [1, -1]) for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++)
      put(['flower-bellflower', 'flower-violet', 'flower-adonis'][(x + y) % 3], fx(27 - sx * x), BY + 26 - sy * y);

  // Phố chợ (Komachi-dōri)
  pathRect('path-cobblestone', 43, 54, 46, 107);
  put('building-pine-cabin', 36, 56, 5, 4); put('building-peach-cabin', 36, 80, 5, 4);
  put('building-starbay-cabin', 48, 62, 5, 4); put('building-orchard-cabin', 48, 86, 5, 4);
  const stalls = ['furniture-food-stall', 'furniture-holiday-thatched-stall', 'furniture-bazaar-stall', 'furniture-holiday-darkwood-stall'];
  let si = 0;
  for (let y = 62; y <= 104; y += 5) put(stalls[si++ % 4], 41, y, 1, 2, 90);
  for (let y = 56; y <= 104; y += 5) put(stalls[si++ % 4], 47, y, 1, 2, 270);
  for (let y = 55; y <= 106; y += 4) { put('utility-laneway-iron-lantern', 42, y); put('utility-laneway-iron-lantern', 47, y + 2); }
  for (const [x, y, c] of [[40, 66, 'decoration-street-vending-machine'], [49, 70, 'decoration-red-vending-machine'], [40, 74, 'decoration-food-fair-sign'], [49, 78, 'decoration-good-eats-lightbox-sign'], [40, 92, 'decoration-holiday-parasol'], [49, 96, 'decoration-leisurely-pause-patio-umbrella'], [40, 100, 'decoration-wooden-a-frame-chalkboard'], [49, 102, 'greenery-street-potted-plant']]) put(c, x, y);

  // Hẻm phố (nhựa đường 2 ô) + đèn
  for (const [x0, y0, x1, y1] of [[18, 72, 78, 73], [100, 72, 151, 73], [18, 96, 151, 97], [28, 53, 29, 107], [112, 62, 113, 107], [138, 62, 139, 107]]) pathRect('path-urban-asphalt', x0, y0, x1, y1);
  for (let x = 20; x <= 150; x += 9) { put('decoration-laneway-streetlamp', x, 74); put('decoration-laneway-streetlamp', x + 4, 98); }
  for (const [x, y, c] of [[30, 60, 'decoration-street-signpost'], [111, 75, 'decoration-street-mailbox'], [137, 93, 'decoration-street-vending-machine'], [114, 99, 'decoration-wooden-crossroads-signpost'], [60, 95, 'decoration-street-vending-machine'], [100, 95, 'utility-street-ac-unit']]) put(c, x, y);

  // Ga tàu (trên bến)
  pathRect('path-square-brick', 19, 99, 27, 107); pathRect('path-square-brick', 30, 99, 41, 107);
  put('furniture-bus-shelter', 20, 100, 2, 1); put('furniture-bus-shelter', 33, 100, 2, 1); put('decoration-street-info-board', 36, 100, 2, 1);
  for (const [x, y, c, w] of [[23, 100, 'decoration-vintage-red-mailbox', 1], [31, 104, 'decoration-street-vending-machine', 1], [32, 104, 'decoration-red-vending-machine', 1], [38, 104, 'furniture-street-public-seating', 3], [19, 104, 'greenery-street-shrub-planter', 2], [35, 106, 'decoration-this-way-sign', 1]]) put(c, x, y, w, 1);

  // Nhà ở trong phố + vườn nhỏ
  put('building-plush-cabin', 19, 58, 4, 5); put('building-forest-cabin', 19, 80, 5, 4); put('building-boat-cabin', 31, 84, 5, 4);
  put('building-myhouse', 102, 77, 5, 5); put('building-fluorite-cabin', 102, 86, 5, 4); put('building-sunset-cabin', 120, 77, 5, 4);
  put('building-wave-cabin', 144, 118, 5, 4); // quán cà phê ven biển
  for (let i = 0; i < 220; i++) {
    const x = 18 + Math.floor(rnd() * 134), y = 54 + Math.floor(rnd() * 54);
    if (!grass(x, y) || E(x, y) !== 1) continue;
    const r = rnd();
    if (put(r < 0.3 ? 'tree-plum' : r < 0.5 ? 'tree-peach' : r < 0.75 ? 'plant-azalea' : r < 0.9 ? 'plant-gardenia' : 'greenery-street-potted-plant', x, y)) mark(x - 1, y - 1, 3, 3);
  }

  // Ven biển
  pathRect('path-urban-asphalt', 18, 110, 151, 112);
  for (let x = 18; x <= 151; x++) if (![24, 25, 26, 27, 43, 44, 45, 46, 74, 75, 88, 89, 125, 126].includes(x)) put('decoration-low-stone-fence', x, 114); // đê kè
  pathRect('path-seaside-wave', 18, 115, 151, 116);
  for (const [a, b] of [[24, 27], [43, 46], [88, 89], [125, 126]]) pathRect('path-seaside-wave', a, 113, b, 113);
  pathRect('path-seaside-wave', 24, 117, 27, 123);
  for (let x = 20; x <= 150; x += 8) put('decoration-laneway-streetlamp', x, 113);
  for (let x = 29; x <= 70; x += 3) put(x % 2 ? 'tree-welcoming-pine' : 'tree-fir', x, 119);
  for (const x of [32, 44, 56, 66]) put('furniture-stone-garden-bench', x, 121, 2, 1);
  for (const [x0, x1] of [[98, 107], [114, 123], [130, 139]]) {  // 3 sàn gỗ quán cà phê
    pathRect('path-yellow-board', x0, 118, x1, 123);
    for (const [dx, dy] of [[1, 1], [5, 1], [1, 4], [5, 4]]) {
      put('furniture-maizeglow-wooden-square-table', x0 + dx + 1, 118 + dy);
      put('furniture-maizeglow-wooden-chair', x0 + dx, 118 + dy, 1, 1, 0, true);
      put('furniture-maizeglow-wooden-chair', x0 + dx + 2, 118 + dy, 1, 1, 0, true);
      put(dx === 1 ? 'decoration-holiday-parasol' : 'decoration-leisurely-pause-patio-umbrella', x0 + dx + 1, 117 + dy, 1, 1, 0, true);
    }
    put('utility-seaside-serenade-floor-lamp', x0, 118); put('utility-seaside-serenade-floor-lamp', x1, 118); put('decoration-wooden-a-frame-chalkboard', x0 + 4, 117);
  }
  pathRect('path-yellow-board', 142, 117, 151, 123);
  for (const [x, y, c, w, h] of [[60, 126, 'decoration-holiday-fishing-boat', 2, 1], [82, 127, 'decoration-holiday-fishing-boat', 2, 1], [100, 126, 'decoration-holiday-parasol', 1, 1], [106, 126, 'decoration-holiday-parasol', 1, 1], [118, 127, 'decoration-wildwood-bonfire', 2, 2], [70, 127, 'decoration-paper-boat-lantern', 1, 1], [134, 126, 'decoration-holiday-parasol', 1, 1]]) put(c, x, y, w, h);

  // ---------- ghi vào petitmaker rồi tải lại ----------
  const rle = (a) => { const t = []; let p = a[0], n = 1; for (let i = 1; i < a.length; i++) { if (a[i] === p) n++; else { t.push(n > 1 ? n + '*' + p : p); p = a[i]; n = 1; } } t.push(n > 1 ? n + '*' + p : p); return t.join(','); };
  const save = {
    version: 3, templateId: 'tafa', cells: rle(cells), objects: objs,
    metadata: { savedAt: new Date().toISOString() },
    provenance: { v: 1, ledger: [], session: { aiAnalysisUsed: false, aiWritesUsed: false, aiAcceptedCount: 0, proceduralRuns: 0, analysisOnlyCalls: 0, humanAfterAi: false, aiAfterHuman: false }, cells: [], objects: [] },
    camera: { view2d: { x: 0, y: -156, zoom: 0.07 } }, autosave: 1,
  };
  localStorage.setItem('petit-planet-autosave', JSON.stringify(save));
  console.log('Đã dựng', objs.length, 'món. Đang tải lại…');
  // Lưu ý: bản đã xuất (pho-bien-nhat-taffeh.json) còn tỉa thêm 16 cây / hoa ở khu đồi đền cho khỏi vượt tải.
  location.reload();
})();
