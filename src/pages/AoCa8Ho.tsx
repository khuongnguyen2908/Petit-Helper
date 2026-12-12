import { useMemo, useState, type PointerEvent } from 'react';
import { useJson, vals, type Row } from '../lib/data';
import { href, filterHref } from '../lib/router';
import { useT } from '../lib/lang';
import { GUIDE_SECTION } from '../sections';
import {
  N, STEPS, WHY, FISH_TYPES, BUG_TYPES, SOURCE, TERRAIN_STEP, FLOOR_STEP, TERRAIN_LABEL, FLOOR_LABEL,
  terrainAt, floorCells, type TerrainKind, type FloorCell,
} from '../noi-dung/ao-ca-8-ho';
import { Ten } from '../components/Ten';
import { Img } from '../components/ui';

/**
 * Hướng dẫn xây "Ao cá 8 hồ + bãi bắt côn trùng" (#/huong-dan/ao-ca-8-ho), mở từ khối "Hướng dẫn xây đảo" ở trang Hướng dẫn.
 * Bản đồ 54×54 ô đất vẽ bằng SVG từ noi-dung/ao-ca-8-ho.ts; chọn bước để xem lớp của bước đó.
 * Danh sách cá / côn trùng lấy từ creatures.json theo "habitat" của wiki (tự cập nhật).
 */
export const AO_CA_SLUG = 'ao-ca-8-ho';
export const AO_CA_TITLE = 'Ao cá 8 hồ + bãi côn trùng';

const S = 12;
const OX = 28;
const OY = 22;
const TERRAIN_COLOR: Record<TerrainKind, string> = { wall: '#854F0B', side: '#378ADD', corner: '#85B7EB', cap: '#27500A', fall: '#185FA5' };

export function AoCa8Ho() {
  const [step, setStep] = useState(0);
  const [hover, setHover] = useState<{ c: number; r: number; u: number; v: number } | null>(null);
  const terrain = useMemo(() => {
    const out: { c: number; r: number; k: TerrainKind }[] = [];
    for (let r = 1; r <= N; r++) for (let c = 1; c <= N; c++) { const k = terrainAt(c, r); if (k) out.push({ c, r, k }); }
    return out;
  }, []);
  const floor = useMemo(() => floorCells(), []);
  const floorAt = useMemo(() => {
    const m = new Map<string, FloorCell[]>();
    for (const f of floor) { const k = `${f.u}:${f.v}`; m.set(k, [...(m.get(k) ?? []), f]); }
    return m;
  }, [floor]);

  // Bước đang xem: bước sau ẩn, bước trước mờ; 0 = xem toàn bộ
  const shown = (s: number) => step === 0 || s <= step;
  const op = (s: number) => (step === 0 || s === step ? 1 : 0.35);

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    const q = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    const x = (q.x - OX) / S, y = (q.y - OY) / S;
    if (x < 0 || y < 0 || x >= N || y >= N) { setHover(null); return; }
    setHover({ c: Math.floor(x) + 1, r: Math.floor(y) + 1, u: Math.round(x), v: Math.round(y) });
  };

  const info = (() => {
    if (!hover) return 'Rê chuột (hoặc chạm) vào bản đồ để xem số cột, số hàng của ô.';
    const k = terrainAt(hover.c, hover.r);
    const tk = k && shown(TERRAIN_STEP[k]) ? TERRAIN_LABEL[k] : 'Nền tầng 3';
    const fl = (floorAt.get(`${hover.u}:${hover.v}`) ?? []).filter((f) => shown(FLOOR_STEP[f.kind]));
    let s = `Ô đất: cột ${hover.c}, hàng ${hover.r} — ${tk}`;
    if (fl.length) s += ` · Ô nền cách ô giữa ${fl[0].dx} ngang, ${fl[0].dy} dọc: ${fl.map((f) => FLOOR_LABEL[f.kind]).join(' + ')}`;
    return s;
  })();

  const ticks = [1, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 54];
  const cur = STEPS.find((s) => s.no === step);

  return (
    <div className="tips-page build-page">
      <p className="muted small"><a href={href(GUIDE_SECTION.id)}>← Hướng dẫn</a></p>
      <div className="page-head">
        <Img file="Fishing Rod Icon.png" size={64} alt="" className="page-icon" />
        <div>
          <h1>{AO_CA_TITLE}</h1>
          <p className="muted">
            Hướng dẫn xây đảo 7 bước: 8 hồ câu đủ 4 loại cá (sông, đồng bằng, núi cao, dưới thác), 12 thác nước, giữa đảo là bãi bắt côn trùng.
            Bản đồ vẽ lại từng ô, bấm từng bước để xem làm gì ở đâu.
          </p>
        </div>
      </div>

      <section className="panel build-note">
        <h2>Hai loại ô — đọc trước khi làm</h2>
        <ul>
          <li><b>Ô đất</b> (công cụ địa hình: nâng, hạ, nước): nền là <b>54×54 ô đất</b>. Bước 1, 4, 5, 6, 7 đếm bằng ô đất.</li>
          <li><b>Ô nền</b> (công cụ lát nền, đặt hoa / cây): lưới này <b>lệch nửa ô</b> so với ô đất — mép vách đất cắt ngang giữa ô nền.
            Vì vậy nền 54 ô đất có 53 ô nền nguyên + nửa ô mỗi mép, và có một ô nền chính giữa. Bước 2, 3 đếm bằng ô nền.</li>
          <li>Đừng đổi sang 55×55: ô nền sẽ không còn ô giữa, đường chữ thập và sân 3×3 bị lệch.</li>
        </ul>
      </section>

      <section className="panel">
        <h2>Bản đồ</h2>
        <div className="chips build-steps" aria-label="Chọn bước">
          <button type="button" className={`chip ${step === 0 ? 'on' : ''}`} aria-pressed={step === 0} onClick={() => setStep(0)}>Toàn bộ</button>
          {STEPS.map((s) => (
            <button key={s.no} type="button" className={`chip ${step === s.no ? 'on' : ''}`} aria-pressed={step === s.no} onClick={() => setStep(s.no)}>
              {s.no}. {s.title}
            </button>
          ))}
        </div>
        <svg className="build-map" viewBox={`0 0 ${OX + N * S + 4} ${OY + N * S + 4}`} role="img" aria-label="Bản đồ 54×54 ô đất của ao cá 8 hồ"
          onPointerMove={onMove} onPointerDown={onMove} onPointerLeave={() => setHover(null)}>
          <rect x={OX} y={OY} width={N * S} height={N * S} fill="#C0DD97" />
          {terrain.filter((t) => shown(TERRAIN_STEP[t.k])).map((t) => (
            <rect key={`${t.c}:${t.r}`} x={OX + (t.c - 1) * S} y={OY + (t.r - 1) * S} width={S} height={S} fill={TERRAIN_COLOR[t.k]} opacity={op(TERRAIN_STEP[t.k])} />
          ))}
          <GridLines />
          {floor.filter((f) => shown(FLOOR_STEP[f.kind])).map((f) => <FloorMark key={`${f.kind}:${f.u}:${f.v}`} f={f} opacity={op(FLOOR_STEP[f.kind])} />)}
          {ticks.map((k) => (
            <g key={k} className="build-tick">
              <text x={OX + (k - 0.5) * S} y={OY - 7} textAnchor="middle">{k}</text>
              <text x={OX - 5} y={OY + (k - 0.5) * S + 4} textAnchor="end">{k}</text>
            </g>
          ))}
          {hover && <rect x={OX + (hover.c - 1) * S} y={OY + (hover.r - 1) * S} width={S} height={S} fill="none" stroke="#E24B4A" strokeWidth={2} pointerEvents="none" />}
        </svg>
        <p className="build-info">{info}</p>
        <Legend />
      </section>

      {cur && <StepCard s={cur} open />}
      {!cur && STEPS.map((s) => <StepCard key={s.no} s={s} onPick={() => { setStep(s.no); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />)}
      {cur && (
        <div className="chips build-nav">
          {cur.no > 1 && <button type="button" className="chip" onClick={() => setStep(cur.no - 1)}>← Bước {cur.no - 1}</button>}
          <button type="button" className="chip" onClick={() => setStep(0)}>Xem tất cả các bước</button>
          {cur.no < STEPS.length && <button type="button" className="chip" onClick={() => setStep(cur.no + 1)}>Bước {cur.no + 1} →</button>}
        </div>
      )}

      <section className="panel">
        <h2>Vì sao xếp như vậy?</h2>
        <div className="build-why">
          {WHY.map((w, i) => <div key={w.title} className="build-why-item"><b>{i + 1}. {w.title}</b><p>{w.text}</p></div>)}
        </div>
      </section>

      <Catch />

      <section className="panel starsea-source">
        <h2>Nguồn</h2>
        <p className="small">
          Theo bộ ảnh hướng dẫn "Ao cá 8 hồ + bãi bắt côn trùng" của <b>{SOURCE.author}</b> (UID {SOURCE.uid},{' '}
          <a href={SOURCE.link} target="_blank" rel="noopener noreferrer">facebook.com/Th1nhNg0</a>).
          Petit Helper tự vẽ lại bản đồ từ số đo trong ảnh và viết lại bằng lời mình, không dùng lại ảnh gốc.
        </p>
        <p className="muted small">
          Các bước ghi "đang kiểm chứng" là số đo từ ảnh, có thể lệch 1 ô; sẽ sửa khi có người xây thử. Danh sách cá, côn trùng lấy từ wiki theo nơi sống, tự cập nhật.
          Thấy sai thì báo qua mục Góp ý.
        </p>
      </section>
    </div>
  );
}

function GridLines() {
  const lines = [];
  for (let i = 0; i <= N; i++) {
    const major = i % 5 === 0 || i === N;
    const p = { stroke: '#27500A', strokeWidth: major ? 0.9 : 0.35, opacity: major ? 0.7 : 0.4 };
    lines.push(<line key={`x${i}`} x1={OX + i * S} y1={OY} x2={OX + i * S} y2={OY + N * S} {...p} />);
    lines.push(<line key={`y${i}`} x1={OX} y1={OY + i * S} x2={OX + N * S} y2={OY + i * S} {...p} />);
  }
  return <g pointerEvents="none">{lines}</g>;
}

/** Ô nền: tâm (u, v) theo đơn vị ô đất → lệch nửa ô so với lưới đất */
function FloorMark({ f, opacity }: { f: FloorCell; opacity: number }) {
  const x = OX + f.u * S, y = OY + f.v * S;
  const sq = (fill: string) => <rect x={x - S / 2} y={y - S / 2} width={S} height={S} fill={fill} opacity={opacity} pointerEvents="none" />;
  switch (f.kind) {
    case 'path': return sq('#5F5E5A');
    case 'plaza': return sq('#D85A30');
    case 'bed': return sq('#8A5A2B');
    case 'tree': return <circle cx={x} cy={y} r={S * 0.42} fill="#EF9F27" stroke="#633806" strokeWidth={1} opacity={opacity} pointerEvents="none" />;
    case 'bush': return <circle cx={x} cy={y} r={S * 0.38} fill="#3B6D11" stroke="#173404" strokeWidth={0.8} opacity={opacity} pointerEvents="none" />;
    default: return <circle cx={x} cy={y} r={S * 0.26} fill="#FAC775" stroke="#854F0B" strokeWidth={0.8} opacity={opacity} pointerEvents="none" />;
  }
}

function Legend() {
  const sw = (bg: string, round = false) => <span className="build-sw" style={{ background: bg, borderRadius: round ? '50%' : 3 }} />;
  return (
    <div className="build-legend">
      <div><b>Ô đất</b> (công cụ địa hình)</div>
      <span>{sw(TERRAIN_COLOR.side)}Hồ cạnh: tầng 2 + nước</span>
      <span>{sw(TERRAIN_COLOR.corner)}Hồ góc: nước trên tầng 3</span>
      <span>{sw(TERRAIN_COLOR.fall)}Thác: tầng 4 + nước</span>
      <span>{sw(TERRAIN_COLOR.cap)}Bờ thác: tầng 4</span>
      <span>{sw(TERRAIN_COLOR.wall)}Tường chữ L: tầng 5</span>
      <div><b>Ô nền</b> (lát nền, đặt cây — lệch nửa ô)</div>
      <span>{sw('#5F5E5A')}Đường</span>
      <span>{sw('#D85A30')}Sân giữa 3×3</span>
      <span>{sw('#8A5A2B')}Luống đất nâu</span>
      <span>{sw('#FAC775', true)}Hoa</span>
      <span>{sw('#EF9F27', true)}Cây</span>
      <span>{sw('#3B6D11', true)}Bụi</span>
    </div>
  );
}

function StepCard({ s, open, onPick }: { s: (typeof STEPS)[number]; open?: boolean; onPick?: () => void }) {
  return (
    <section className={`panel build-step ${open ? 'on' : ''}`}>
      <h2>
        Bước {s.no}: {s.title} <span className="muted small">— {s.short}</span>
      </h2>
      <div className="starsea-tags">
        <span className={`pill ${s.tool === 'dat' ? 'q-green' : 'q-gold'}`}>{s.tool === 'dat' ? 'Đếm ô đất' : 'Đếm ô nền'}</span>
        {!s.verified && <span className="pill q-purple" title="Số đo từ ảnh hướng dẫn, có thể lệch 1 ô">Đang kiểm chứng</span>}
      </div>
      <ul>{s.lines.map((l) => <li key={l}>{l}</li>)}</ul>
      {onPick && <button type="button" className="link-btn" onClick={onPick}>Xem bước này trên bản đồ</button>}
    </section>
  );
}

/** Cá và côn trùng bắt được ở ao, theo nơi sống trên wiki. Không gồm đặc sản Islet (không có trên đảo nhà). */
function Catch() {
  const { data } = useJson<Row[]>('creatures.json');
  const t = useT();
  const [galaxy, setGalaxy] = useState<'' | 'Hexia' | 'Taffeh'>('');
  const ok = (r: Row) => vals(r, 'distribution').some((d) => d === 'All Regions' || (galaxy ? d === galaxy : d === 'Hexia' || d === 'Taffeh'));
  const by = (h: string) => (data ?? []).filter((r) => vals(r, 'habitat').includes(h) && ok(r)).sort((a, b) => a.page_name.localeCompare(b.page_name));
  const Group = ({ habitat, name, sub }: { habitat: string; name: string; sub: string }) => {
    const rows = by(habitat);
    if (!rows.length) return null;
    return (
      <div className="build-catch">
        <h3>{name} <span className="muted small">({sub} · {rows.length} loài)</span></h3>
        <div className="starsea-items">
          {rows.map((r) => (
            <a key={r.page_name} className="cook-item" href={href('sinh-vat', r.page_name)}
              title={[r.page_name, ...vals(r, 'distribution'), ...vals(r, 'time'), ...vals(r, 'weather')].map((x, i) => (i ? t(x) : x)).join(' · ')}>
              <Img file={r.image as string | undefined} size={48} alt={r.page_name} className="cook-icon" />
              <span className="cook-name"><Ten name={r.page_name} en={false} /></span>
            </a>
          ))}
        </div>
        <a className="small" href={filterHref('sinh-vat', 'habitat', habitat)}>Xem bảng đầy đủ (giờ, thời tiết, giá) →</a>
      </div>
    );
  };
  return (
    <section className="panel">
      <h2>Câu được cá gì, bắt được côn trùng gì?</h2>
      <p className="muted small">Lấy từ wiki theo nơi sống của từng loài. Không gồm đặc sản Islet (không có trên đảo nhà). Rê chuột vào con vật để xem khu vực, giờ, thời tiết.</p>
      <div className="chips cook-tools" aria-label="Lọc theo thiên hà">
        {([['', 'Cả hai thiên hà'], ['Hexia', 'Hexia'], ['Taffeh', 'Taffeh']] as const).map(([k, l]) => (
          <button key={k || 'all'} type="button" className={`chip ${galaxy === k ? 'on' : ''}`} aria-pressed={galaxy === k} onClick={() => setGalaxy(k)}>{l}</button>
        ))}
      </div>
      {!data ? <p className="muted">Đang tải…</p> : (
        <>
          {FISH_TYPES.map((f) => <Group key={f.habitat} habitat={f.habitat} name={f.name} sub={f.ponds} />)}
          {BUG_TYPES.map((b) => <Group key={b.habitat} habitat={b.habitat} name={`Côn trùng ${b.name.toLowerCase()}`} sub={b.where} />)}
        </>
      )}
    </section>
  );
}
