import { useEffect, useMemo, useState } from 'react';
import { fold } from '../lib/data';
import { go, href, withQuery } from '../lib/router';
import { useResolver, type Resolver } from '../lib/links';
import { useNames } from '../lib/lang';
import { STARSEA_SECTION, NEIGHBOR_SECTION } from '../sections';
import { ISLETS, KIND_LABEL, KIND_ORDER, SPECIAL_NEIGHBORS, SOURCE, type Islet, type IsletKind, type Resource } from '../noi-dung/starsea-tuyet-roi';
import { Ten } from '../components/Ten';
import { Img } from '../components/ui';

/**
 * Trang Starsea mùa Tuyết Rơi (#/starsea-tuyet-roi): 12 Islet, sinh vật, tài nguyên, đố máy hát.
 * Dữ liệu viết tay ở noi-dung/starsea-tuyet-roi.ts (theo cẩm nang người chơi, có ghi nguồn).
 * Lọc trên đường dẫn: ?q= (tên sinh vật / tài nguyên / Islet, tiếng Anh hoặc tiếng Việt), ?loai= (loại sinh vật hoặc "do" = có đố máy hát).
 */
type KindFilter = IsletKind | 'do' | '';

export function StarseaSnowfall({ query }: { query: URLSearchParams }) {
  const resolver = useResolver();
  const names = useNames();
  const q = query.get('q') ?? '';
  const raw = query.get('loai') ?? '';
  const kind: KindFilter = raw === 'do' || raw in KIND_LABEL ? (raw as KindFilter) : '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const setParams = (p: { q?: string; loai?: string }) => {
    const next = { q, loai: kind, ...p };
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) u.set(k, v);
    go(withQuery(href(STARSEA_SECTION.id), u), true);
  };
  useEffect(() => {
    if (text === q) return;
    const id = setTimeout(() => setParams({ q: text }), 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, q]);

  const needle = fold(q.trim());
  const hit = (n: string) => !needle || fold(`${n} ${names(n)?.vi ?? ''}`).includes(needle);
  const resName = (r: Resource) => (typeof r === 'string' ? r : r.text);

  const shown = useMemo(() => ISLETS
    .filter((i) => !kind || (kind === 'do' ? !!i.puzzle : !!i.creatures[kind]))
    .map((i) => {
      const nameHit = !!needle && fold(`${i.name} ${i.nghia}`).includes(needle);
      const keep = (n: string) => nameHit || hit(n);
      const creatures = Object.fromEntries(KIND_ORDER.filter((k) => i.creatures[k]).map((k) => [k, i.creatures[k]!.filter(keep)]).filter(([, l]) => l.length)) as Islet['creatures'];
      const resources = i.resources.filter((r) => keep(resName(r)));
      return { ...i, creatures, resources, match: !needle || nameHit || Object.keys(creatures).length > 0 || resources.length > 0 };
    })
    .filter((i) => i.match),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  [kind, needle, names]);

  const chips: [KindFilter, string][] = [['', 'Tất cả'], ...KIND_ORDER.map((k) => [k, KIND_LABEL[k]] as [KindFilter, string]), ['do', 'Có đố máy hát']];

  return (
    <div className="tips-page starsea-page">
      <div className="page-head">
        <Img file={STARSEA_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Starsea mùa Tuyết Rơi</h1>
          <p className="muted">
            12 Islet của Starsea mùa Tuyết Rơi (Season of Snowfall): mỗi Islet có sinh vật gì, nhặt được hoa, cây, quặng gì, và cách giải đố máy hát.
            Bấm vào sinh vật hoặc món để xem chi tiết.
          </p>
        </div>
      </div>

      <section className="panel starsea-intro">
        <h2>Cách đi</h2>
        <p>Vào Starsea ở Hexia, đi xuống dưới cùng bản đồ tới <b>Cổng Dịch Chuyển mùa Tuyết Rơi</b>. Qua cổng là tới vùng 12 Islet bên dưới.</p>
        <p className="muted small">
          Sinh vật đặc trưng của mùa này nằm trong 4 nhóm trên wiki:{' '}
          {['Over the Flowing Streams: Snowfall', 'Over the Abyssal Deeps: Snowfall', 'Where the Tides Break: Snowfall', 'Entomic Chorus of the Forest: Snowfall'].map((g, i) => {
            const to = resolver.resolve(g);
            return <span key={g}>{i > 0 && ', '}{to ? <a href={to}>{g}</a> : g}</span>;
          })}.
        </p>
        <h3>Hàng xóm có thể gặp</h3>
        <p className="muted small">Mùa này không có Islet riêng cho họ — cứ đi khám phá các Islet là có thể gặp.</p>
        <div className="starsea-items">
          {SPECIAL_NEIGHBORS.map((n) => (
            <a key={n} className="cook-item" href={href(NEIGHBOR_SECTION.id, n)}>
              <Img file={`${n} Icon.png`} size={48} alt={n} className="cook-icon" />
              <span className="cook-name">{n}</span>
            </a>
          ))}
        </div>
      </section>

      <div className="toolbar">
        <label className="field grow">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Món này ở Islet nào? (vd: Blueberry, Fir, Clownfish, cua)" aria-label="Lọc theo sinh vật, tài nguyên hoặc Islet" />
        </label>
      </div>
      <div className="chips cook-tools" aria-label="Lọc theo loại">
        {chips.map(([k, label]) => (
          <button key={k || 'all'} type="button" className={`chip ${kind === k ? 'on' : ''}`} aria-pressed={kind === k} onClick={() => setParams({ loai: k })}>{label}</button>
        ))}
      </div>

      {!needle && !kind && (
        <nav className="chips starsea-toc" aria-label="Danh sách Islet">
          {ISLETS.map((i) => <a key={i.no} className="chip" href={`#islet-${i.no}`} onClick={(e) => { e.preventDefault(); document.getElementById(`islet-${i.no}`)?.scrollIntoView({ behavior: 'smooth' }); }}>{i.no}. {i.name.replace(/ Islet$/, '')}</a>)}
        </nav>
      )}

      <p className="muted small">{shown.length ? `${shown.length} Islet${needle ? ` có “${q.trim()}”` : ''}.` : `Không Islet nào có “${q.trim()}”.`}</p>

      {shown.map((i) => <IsletCard key={i.no} islet={i} resolver={resolver} open={!!needle} />)}

      <section className="panel starsea-source">
        <h2>Nguồn</h2>
        <p className="small">
          Tổng hợp theo cẩm nang ảnh của <b>{SOURCE.author}</b>, bản Việt hóa của <b>{SOURCE.translator}</b>,
          đăng ở <a href={SOURCE.post} target="_blank" rel="noopener noreferrer">nhóm Facebook Petit Planet Vietnamese</a> (12/2026).
          Petit Helper viết lại bằng lời mình và dùng icon của wiki, không dùng lại ảnh của cẩm nang.
        </p>
        <p className="muted small">
          Tên sinh vật và món đã đối chiếu với wiki; vài chỗ cẩm nang ghi nhầm đã sửa theo icon (vd ô "Deep-Sea Lobster" thứ hai ở Beach Islet là Regal Thorny Oyster).
          Wiki chưa có trang riêng cho từng Islet nên thấy sai thì báo qua mục Góp ý.
        </p>
      </section>
    </div>
  );
}

function IsletCard({ islet, resolver, open }: { islet: Islet; resolver: Resolver; open: boolean }) {
  const kinds = KIND_ORDER.filter((k) => islet.creatures[k]);
  return (
    <section className="panel starsea-islet" id={`islet-${islet.no}`}>
      <h2>
        {islet.no}. {islet.name} <span className="muted small">({islet.nghia})</span>
      </h2>
      <div className="starsea-tags">
        {kinds.map((k) => <span key={k} className="pill">{KIND_LABEL[k]}</span>)}
        {islet.puzzle && <span className="pill q-blue">Đố máy hát</span>}
      </div>

      {kinds.map((k) => (
        <details key={k + String(open)} className="starsea-group" open={open}>
          <summary>{KIND_LABEL[k]} <span className="muted small">({islet.creatures[k]!.length} loài)</span></summary>
          <div className="starsea-items">{islet.creatures[k]!.map((n) => <Item key={n} name={n} resolver={resolver} />)}</div>
        </details>
      ))}

      {islet.resources.length > 0 && (
        <>
          <h3>Tài nguyên</h3>
          <div className="starsea-items">
            {islet.resources.map((r) => (typeof r === 'string'
              ? <Item key={r} name={r} resolver={resolver} />
              : <span key={r.text} className="cook-item" title="Wiki chưa có trang món này"><Img size={48} alt={r.text} className="cook-icon" /><span className="cook-name">{r.text}</span></span>))}
          </div>
        </>
      )}

      {islet.puzzle && (
        <>
          <h3>Đố máy hát</h3>
          <ol className="starsea-puzzle">{islet.puzzle.map((s) => <li key={s}>{s}</li>)}</ol>
        </>
      )}
    </section>
  );
}

function Item({ name, resolver }: { name: string; resolver: Resolver }) {
  const e = resolver.entry(name);
  const to = e ? resolver.resolve(name) : null;
  const inner = (
    <>
      <Img file={e?.[2]} size={48} alt={name} className="cook-icon" />
      <span className="cook-name"><Ten name={name} en={false} /></span>
    </>
  );
  return to ? <a className="cook-item" href={to} title={name}>{inner}</a> : <span className="cook-item">{inner}</span>;
}
