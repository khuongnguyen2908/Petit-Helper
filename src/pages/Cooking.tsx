import { useEffect, useMemo, useState } from 'react';
import { useJson, vals, fold, type Row } from '../lib/data';
import { go, href, withQuery } from '../lib/router';
import { useResolver } from '../lib/links';
import { useT, useNames } from '../lib/lang';
import { COOK_SECTION } from '../sections';
import { DishRecipe, slotsOf, useCookIcons } from '../components/NauAn';
import { Ten, TAM_TITLE } from '../components/Ten';
import { Img, QualityPill, Loading, ErrorBox } from '../components/ui';

/** Thứ tự nhóm món (theo phân loại của wiki); phân loại khác / trống để cuối. */
const CATEGORY_ORDER = ['Everyday Dishes', 'Signature Dishes', 'Signature Dish', 'Secret Dishes', 'Banquet Dishes'];

/**
 * Trang Nấu ăn (#/nau-an): công thức mọi món vẽ bằng icon, chia theo phân loại món.
 * Lọc trên đường dẫn: ?q= (tên món / nguyên liệu, tiếng Anh hoặc tiếng Việt), ?dc= (dụng cụ nấu) — như trang Lai hoa.
 */
export function Cooking({ query }: { query: URLSearchParams }) {
  const { data, error } = useJson<Row[]>('dishes.json');
  const resolver = useResolver();
  const icons = useCookIcons();
  const t = useT();
  const names = useNames();
  const q = query.get('q') ?? '';
  const tool = query.get('dc') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const setParams = (nq: string, ndc: string) => {
    const p = new URLSearchParams();
    if (nq) p.set('q', nq);
    if (ndc) p.set('dc', ndc);
    go(withQuery(href(COOK_SECTION.id), p), true);
  };
  useEffect(() => {
    if (text === q) return;
    const id = setTimeout(() => setParams(text, tool), 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, q]);

  const withRecipe = useMemo(() => (data ?? []).filter((r) => slotsOf(r).length), [data]);
  const tools = useMemo(() => [...new Set(withRecipe.flatMap((r) => vals(r, 'kitchenware')))].sort(), [withRecipe]);
  const needle = fold(q.trim());
  const words = (n: string) => `${n} ${names(n)?.vi ?? ''}`;
  const shown = useMemo(() => withRecipe.filter((r) =>
    (!tool || vals(r, 'kitchenware').includes(tool)) &&
    (!needle || fold([r.page_name, ...slotsOf(r).flatMap((s) => s.options)].map(words).join(' ')).includes(needle)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [withRecipe, tool, needle, names]);
  const groups = useMemo(() => {
    const by = new Map<string, Row[]>();
    for (const r of shown) {
      const c = vals(r, 'category')[0] ?? '';
      by.set(c, [...(by.get(c) ?? []), r]);
    }
    const rank = (c: string) => (CATEGORY_ORDER.includes(c) ? CATEGORY_ORDER.indexOf(c) : c ? 50 : 99);
    return [...by.entries()].sort(([a], [b]) => rank(a) - rank(b) || a.localeCompare(b))
      .map(([c, rows]) => [c, rows.sort((a, b) => (Number(a.number) || 999) - (Number(b.number) || 999) || a.page_name.localeCompare(b.page_name))] as const);
  }, [shown]);
  const noRecipe = (data ?? []).filter((r) => !slotsOf(r).length);

  return (
    <div className="tips-page">
      <div className="page-head">
        <Img file={COOK_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Nấu ăn</h1>
          <p className="muted">
            Công thức nấu mọi món, lấy từ wiki mỗi ngày. Ô viền nét đứt là <b>nhóm</b>: dùng nguyên liệu nào trong nhóm cũng được
            (bấm vào để xem các món dùng nhóm đó). Bấm vào món hoặc nguyên liệu để xem chi tiết.
            {' '}Tên có dấu <span className="ten-tam" title={TAM_TITLE}>*</span> là tên tạm dịch, có thể khác tên trong game.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <label className="field grow">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Lọc theo món hoặc nguyên liệu… (vd: cá, Tomato, trái cây)" aria-label="Lọc theo món hoặc nguyên liệu" />
        </label>
      </div>
      <div className="chips cook-tools">
        <button type="button" className={`chip ${!tool ? 'on' : ''}`} onClick={() => setParams(q, '')}>Mọi dụng cụ</button>
        {tools.map((k) => (
          <button key={k} type="button" className={`chip ${tool === k ? 'on' : ''}`} onClick={() => setParams(q, tool === k ? '' : k)}>
            <Img file={icons[k]} size={48} alt="" className="chip-icon" /> {t(k)}
          </button>
        ))}
      </div>

      {error ? <ErrorBox error={error} /> : !data || !resolver.ready ? <Loading /> : (
        <>
          <p className="muted">
            {needle || tool
              ? (shown.length ? `${shown.length} / ${withRecipe.length} công thức khớp.` : 'Không có công thức nào khớp.')
              : `${withRecipe.length} công thức nấu ăn.`}
          </p>
          {groups.map(([cat, rows]) => (
            <section key={cat || 'khac'} className="panel">
              <h2>{cat ? t(cat) : 'Khác'} <span className="muted small">({rows.length} món)</span></h2>
              <div className="cook-list">
                {rows.map((r) => (
                  <div key={r.page_name} className="cook-card">
                    <a className="cook-dish" href={href('mon-an', r.page_name)}>
                      <Img file={r.image as string | undefined} size={64} alt={r.page_name} className="cook-dish-img" missing="gardevoir" />
                      <span className="cook-dish-text">
                        <span className="cook-dish-name"><Ten name={r.page_name} /></span>
                        <span className="muted small">{[r.strength ? `+${r.strength} thể lực` : '', ...vals(r, 'type').map(t)].filter(Boolean).join(' · ')}</span>
                      </span>
                      <QualityPill q={r.quality} />
                    </a>
                    <DishRecipe row={r} resolver={resolver} onGroup={(g) => { setText(g); setParams(g, tool); }} />
                  </div>
                ))}
              </div>
            </section>
          ))}
          {!needle && !tool && noRecipe.length > 0 && (
            <p className="muted small">
              Wiki chưa ghi công thức của {noRecipe.length} món:{' '}
              {noRecipe.map((r, i) => <span key={r.page_name}>{i > 0 && ', '}<a href={href('mon-an', r.page_name)}><Ten name={r.page_name} en={false} /></a></span>)}.
            </p>
          )}
        </>
      )}
    </div>
  );
}
