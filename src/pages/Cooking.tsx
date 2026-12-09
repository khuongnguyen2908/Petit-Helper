import { Fragment, useEffect, useMemo, useState } from 'react';
import { useJson, vals, fold, type Row } from '../lib/data';
import { go, href, withQuery } from '../lib/router';
import { useResolver } from '../lib/links';
import { useT, useNames, useLang } from '../lib/lang';
import { COOK_SECTION } from '../sections';
import { COOK_TIERS, tierOf, unlockVi, type SkillLevel } from '../lib/cap-nau-an';
import { DishRecipe, slotsOf, useCookIcons, useEffectText } from '../components/NauAn';
import { MON_ANH_GAME } from '../noi-dung/mon-anh-game';
import { Ten, TAM_TITLE } from '../components/Ten';
import { Img, QualityPill, Loading, ErrorBox } from '../components/ui';

/**
 * Trang Nấu ăn (#/nau-an): công thức mọi món vẽ bằng icon, chia theo nhóm cấp kỹ năng nấu ăn (src/lib/cap-nau-an.ts).
 * Cuối trang: món wiki chưa có, chép từ ảnh sách công thức trong game (noi-dung/mon-anh-game.ts).
 * Lọc trên đường dẫn: ?q= (tên món / nguyên liệu, tiếng Anh hoặc tiếng Việt), ?dc= (dụng cụ nấu), ?cap= (nhóm cấp) — như trang Lai hoa.
 */
export function Cooking({ query }: { query: URLSearchParams }) {
  const { data, error } = useJson<Row[]>('dishes.json');
  const { data: nau } = useJson<{ skill?: SkillLevel[] }>('nau-an.json');
  const resolver = useResolver();
  const icons = useCookIcons();
  const t = useT();
  const names = useNames();
  const q = query.get('q') ?? '';
  const tool = query.get('dc') ?? '';
  const cap = COOK_TIERS.some((x) => x.id === query.get('cap')) ? query.get('cap')! : '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  const setParams = (p: { q?: string; dc?: string; cap?: string }) => {
    const next = { q, dc: tool, cap, ...p };
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v) u.set(k, v);
    go(withQuery(href(COOK_SECTION.id), u), true);
  };
  useEffect(() => {
    if (text === q) return;
    const id = setTimeout(() => setParams({ q: text }), 250);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, q]);

  const withRecipe = useMemo(() => (data ?? []).filter((r) => slotsOf(r).length), [data]);
  const tools = useMemo(() => [...new Set(withRecipe.flatMap((r) => vals(r, 'kitchenware')))].sort(), [withRecipe]);
  const needle = fold(q.trim());
  const words = (n: string) => `${n} ${names(n)?.vi ?? ''}`;
  const shown = useMemo(() => withRecipe.filter((r) =>
    (!tool || vals(r, 'kitchenware').includes(tool)) &&
    (!cap || tierOf(r)?.id === cap) &&
    (!needle || fold([r.page_name, ...slotsOf(r).flatMap((s) => s.options)].map(words).join(' ')).includes(needle)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ), [withRecipe, tool, cap, needle, names]);
  // Chia theo nhóm cấp (thứ tự trong COOK_TIERS); món chưa rõ phân loại để cuối
  const groups = useMemo(() => {
    const by = new Map<string, Row[]>();
    for (const r of shown) {
      const id = tierOf(r)?.id ?? '';
      by.set(id, [...(by.get(id) ?? []), r]);
    }
    const rank = (id: string) => { const i = COOK_TIERS.findIndex((x) => x.id === id); return i < 0 ? 99 : i; };
    return [...by.entries()].sort(([a], [b]) => rank(a) - rank(b))
      .map(([id, rows]) => [COOK_TIERS.find((x) => x.id === id), rows.sort((a, b) => (Number(a.number) || 999) - (Number(b.number) || 999) || a.page_name.localeCompare(b.page_name))] as const);
  }, [shown]);
  const noRecipe = (data ?? []).filter((r) => !slotsOf(r).length);
  const et = useEffectText();
  // Món chỉ có trong ảnh game: ẩn khi wiki đã có món cùng tên Việt; không có dụng cụ / cấp nên ẩn khi đang lọc theo dụng cụ / cấp
  const gameOnly = useMemo(() => {
    if (tool || cap) return [];
    const onWiki = new Set((data ?? []).map((r) => names(r.page_name)?.vi).filter(Boolean));
    return MON_ANH_GAME.filter((m) => !onWiki.has(m.vi) &&
      (!needle || fold([m.vi, ...m.nl.flatMap((s) => s.options).map(words)].join(' ')).includes(needle)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, tool, cap, needle, names]);
  const skill = nau?.skill ?? [];
  const titleOf = (from: number | null) => skill.find((s) => s.level === from)?.title;

  return (
    <div className="tips-page">
      <div className="page-head">
        <Img file={COOK_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Nấu ăn</h1>
          <p className="muted">
            Công thức nấu mọi món, lấy từ wiki mỗi ngày, chia theo cấp kỹ năng nấu ăn. Ô viền nét đứt là <b>nhóm</b>: dùng nguyên liệu nào trong nhóm cũng được
            (bấm vào để xem các món dùng nhóm đó). Bấm vào món hoặc nguyên liệu để xem chi tiết.
            {' '}Tên có dấu <span className="ten-tam" title={TAM_TITLE}>*</span> là tên tạm dịch, có thể khác tên trong game.
          </p>
        </div>
      </div>

      {skill.length > 0 && <SkillTable skill={skill} />}

      <div className="toolbar">
        <label className="field grow">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Lọc theo món hoặc nguyên liệu… (vd: cá, Tomato, trái cây)" aria-label="Lọc theo món hoặc nguyên liệu" />
        </label>
      </div>
      <div className="chips cook-tools" aria-label="Lọc theo cấp nấu ăn">
        <button type="button" className={`chip ${!cap ? 'on' : ''}`} onClick={() => setParams({ cap: '' })}>Mọi cấp</button>
        {COOK_TIERS.map((x) => (
          <button key={x.id} type="button" className={`chip ${cap === x.id ? 'on' : ''}`} onClick={() => setParams({ cap: cap === x.id ? '' : x.id })}>
            {x.from ? x.label : x.dish}
          </button>
        ))}
      </div>
      <div className="chips cook-tools" aria-label="Lọc theo dụng cụ nấu">
        <button type="button" className={`chip ${!tool ? 'on' : ''}`} onClick={() => setParams({ dc: '' })}>Mọi dụng cụ</button>
        {tools.map((k) => (
          <button key={k} type="button" className={`chip ${tool === k ? 'on' : ''}`} onClick={() => setParams({ dc: tool === k ? '' : k })}>
            <Img file={icons[k]} size={48} alt="" className="chip-icon" /> {t(k)}
          </button>
        ))}
      </div>

      {error ? <ErrorBox error={error} /> : !data || !resolver.ready ? <Loading /> : (
        <>
          <p className="muted">
            {needle || tool || cap
              ? (shown.length ? `${shown.length} / ${withRecipe.length} công thức khớp.` : gameOnly.length ? 'Không có món nào của wiki khớp — xem nhóm món theo ảnh game bên dưới.' : 'Không có công thức nào khớp.')
              : `${withRecipe.length} công thức nấu ăn.`}
          </p>
          {groups.map(([tier, rows]) => (
            <section key={tier?.id ?? 'khac'} className="panel">
              <h2>
                {tier ? (tier.from ? `${tier.label} · ${tier.dish}` : `${tier.dish} · ${tier.label.toLowerCase()}`) : 'Chưa rõ phân loại'}
                {' '}<span className="muted small">({rows.length} món{tier?.from && titleOf(tier.from) ? ` · danh hiệu ${titleOf(tier.from)}` : ''})</span>
              </h2>
              {tier && !tier.from && <p className="muted small">Bảng cấp kỹ năng nấu ăn của wiki không nhắc món Bí Quyết — cách học món ghi ở trang từng món (nếu wiki có).</p>}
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
                    <DishRecipe row={r} resolver={resolver} onGroup={(g) => { setText(g); setParams({ q: g }); }} />
                  </div>
                ))}
              </div>
            </section>
          ))}
          {gameOnly.length > 0 && (
            <section className="panel">
              <h2>Món chưa có trên wiki (theo ảnh game) <span className="muted small">({gameOnly.length} món)</span></h2>
              <p className="muted small">Wiki chưa có trang các món này. Tên và công thức chép từ ảnh sách công thức trong game do người chơi chia sẻ (nhóm Facebook Petit Planet Vietnamese, 12/2026); món nào ảnh bị cắt thì ghi "chưa rõ".</p>
              <div className="cook-list">
                {gameOnly.map((m) => (
                  <div key={m.vi} className="cook-card">
                    <div className="cook-dish">
                      <Img size={64} alt={m.vi} className="cook-dish-img" missing="gardevoir" />
                      <span className="cook-dish-text">
                        <span className="cook-dish-name">{m.vi}</span>
                        <span className="muted small">{[m.loai, m.hieuUng ? et(m.hieuUng) : ''].filter(Boolean).join(' · ')}</span>
                      </span>
                    </div>
                    {m.nl.length
                      ? <DishRecipe row={{ page_name: m.vi, ingredients: m.nl }} resolver={resolver} onGroup={(g) => { setText(g); setParams({ q: g }); }} />
                      : <p className="muted small">Không cố định nguyên liệu.</p>}
                  </div>
                ))}
              </div>
            </section>
          )}
          {!needle && !tool && !cap && noRecipe.length > 0 && (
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

/** Bảng cấp kỹ năng nấu ăn (thu gọn sẵn). Chữ "mở khoá" dịch ở chế độ VI; EN giữ nguyên văn wiki. */
function SkillTable({ skill }: { skill: SkillLevel[] }) {
  const { lang } = useLang();
  const tr = (s: string) => (lang === 'vi' ? unlockVi(s) : s);
  return (
    <details className="panel skill-box">
      <summary><b>Cấp kỹ năng nấu ăn (Cooking Skill)</b> <span className="muted small">— cấp nào mở loại món nào, cần bao nhiêu EXP</span></summary>
      <div className="table-scroll">
        <table className="skill-table">
          <thead><tr><th>Cấp</th><th>Mở khoá</th><th>EXP lên cấp</th><th>EXP cộng dồn</th></tr></thead>
          <tbody>
            {skill.map((s, i) => (
              <Fragment key={s.level}>
                {s.title !== skill[i - 1]?.title && <tr className="skill-title"><th colSpan={4}>{s.title}</th></tr>}
                <tr>
                  <td className="skill-lv">{s.level}</td>
                  <td>{s.unlock.map((u) => <div key={u}>{tr(u)}</div>)}</td>
                  <td>{s.next ?? '—'}</td>
                  <td>{s.total ?? '—'}</td>
                </tr>
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
      <p className="muted small">Nguồn: trang “Cooking” của wiki. Wiki chỉ ghi số món mở thêm ở mỗi cấp, chưa ghi món nào — nên công thức bên dưới chia theo nhóm cấp.</p>
    </details>
  );
}
