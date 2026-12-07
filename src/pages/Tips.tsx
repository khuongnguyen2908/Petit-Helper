import { useEffect, useMemo, useState } from 'react';
import { fold } from '../lib/data';
import { go, href, withQuery } from '../lib/router';
import { useResolver } from '../lib/links';
import { TIPS_SECTION } from '../sections';
import { TIP_GROUPS, type Tip } from '../noi-dung/meo';
import { Img } from '../components/ui';
import { RichText, RichTable, plainText } from '../components/RichText';
import { ColorFamilies, FlowerGrid, FlowerGroups, FlowerSpecies, Layouts, flowerWords } from '../components/HoaLai';

/** Chữ cả mẹo (tiêu đề, nội dung, bảng, tên hoa trong hình, ghi chú) — dùng để lọc. */
const tipText = (t: Tip) =>
  fold([t.title, plainText(t.text), ...(t.table ? [...t.table.head, ...t.table.rows.flat()].map(plainText) : []), ...flowerWords(t), t.after ? plainText(t.after) : ''].join(' '));

/**
 * Mỗi mẹo thu gọn còn số + tiêu đề, bấm mới mở. Chữ lọc nằm trên đường dẫn (#/meo?q=…) để Back / gửi link vẫn giữ;
 * đang lọc thì mở sẵn các mẹo khớp. Số thứ tự giữ đúng số gốc trong nhóm kể cả khi lọc.
 */
export function Tips({ query }: { query: URLSearchParams }) {
  const resolver = useResolver();
  const q = query.get('q') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => go(withQuery(href(TIPS_SECTION.id), text ? new URLSearchParams([['q', text]]) : ''), true), 250);
    return () => clearTimeout(t);
  }, [text, q]);

  // Đổi số này để mở hết / thu hết (key đổi → các mẹo dựng lại với trạng thái mới)
  const [allOpen, setAllOpen] = useState({ open: false, round: 0 });
  const setAll = (open: boolean) => setAllOpen((s) => ({ open, round: s.round + 1 }));

  const total = TIP_GROUPS.reduce((n, g) => n + g.tips.length, 0);
  const needle = fold(q.trim());
  const filtering = !!needle;
  const groups = useMemo(
    () => TIP_GROUPS
      .map((g) => ({ ...g, items: g.tips.map((t, i) => ({ t, n: i + 1 })).filter(({ t }) => !needle || tipText(t).includes(needle)) }))
      .filter((g) => g.items.length),
    [needle],
  );
  const shown = groups.reduce((n, g) => n + g.items.length, 0);
  const open = filtering || allOpen.open;

  return (
    <div className="tips-page">
      <div className="page-head">
        <Img file={TIPS_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Mẹo chơi</h1>
          <p className="muted">Mẹo khởi đầu, mẹo nên biết và sai lầm người mới nên tránh. Bấm vào mẹo để xem chi tiết; tên đồ màu tím bấm được.</p>
        </div>
      </div>

      <div className="toolbar">
        <label className="field grow">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Lọc mẹo… (vd: câu cá, Footprint)" aria-label="Lọc mẹo" />
        </label>
        {!filtering && (
          <button type="button" className="btn" onClick={() => setAll(!allOpen.open)}>{allOpen.open ? 'Thu hết' : 'Mở hết'}</button>
        )}
      </div>
      {filtering && <p className="muted">{shown ? `${shown} / ${total} mẹo khớp “${q.trim()}”` : `Không có mẹo nào khớp “${q.trim()}”.`}</p>}

      {groups.map((g) => (
        <section key={g.title} className="panel">
          <h2>{g.title} <span className="muted small">({filtering ? `${g.items.length} / ${g.tips.length}` : g.tips.length})</span></h2>
          {g.blurb && <p className="muted group-blurb">{g.blurb}</p>}
          {g.nguon && (
            <p className="group-blurb tip-source">
              Nguồn: <a href={g.nguon} target="_blank" rel="noopener noreferrer">{g.tenNguon ?? g.nguon}</a>
            </p>
          )}
          <ol className="tip-list">
            {g.items.map(({ t, n }) => (
              <li key={`${open}-${allOpen.round}-${filtering}-${t.title}`} className="tip" data-n={n}>
                <details open={open}>
                  <summary><h3>{t.title}</h3></summary>
                  <div className="tip-body">
                    <RichText text={t.text} resolver={resolver} />
                    {t.table && <RichTable table={t.table} resolver={resolver} />}
                    {t.nhomHoa && <FlowerGroups groups={t.nhomHoa} resolver={resolver} />}
                    {t.loaiHoa && <FlowerSpecies list={t.loaiHoa} resolver={resolver} />}
                    {t.luoi && <FlowerGrid grid={t.luoi} resolver={resolver} />}
                    {t.mau && <ColorFamilies list={t.mau} />}
                    {t.xepO && <Layouts data={t.xepO} resolver={resolver} />}
                    {t.after && <div className="tip-after"><RichText text={t.after} resolver={resolver} /></div>}
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
