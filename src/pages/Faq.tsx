import { useEffect, useMemo, useState } from 'react';
import { fold } from '../lib/data';
import { go, href, withQuery } from '../lib/router';
import { useResolver } from '../lib/links';
import { FAQ_SECTION } from '../sections';
import { FAQ_GROUPS, type FaqItem } from '../noi-dung/hoi-dap';
import { Img, StateBox } from '../components/ui';
import { RichText, RichTable, RichImage, plainText } from '../components/RichText';

/** Chữ lọc nằm trên đường dẫn (#/hoi-dap?q=…) để Back / gửi link vẫn giữ. */
export function Faq({ query }: { query: URLSearchParams }) {
  const resolver = useResolver();
  const q = query.get('q') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => go(withQuery(href(FAQ_SECTION.id), text ? new URLSearchParams([['q', text]]) : ''), true), 250);
    return () => clearTimeout(t);
  }, [text, q]);

  const total = FAQ_GROUPS.reduce((n, g) => n + g.items.length, 0);
  const groups = useMemo(() => {
    const needle = fold(q.trim());
    if (!needle) return FAQ_GROUPS;
    const hit = (it: FaqItem) => fold([
      it.q, plainText(it.a),
      ...(it.table ? [...it.table.head, ...it.table.rows.flat()].map(plainText) : []),
      it.after ? plainText(it.after) : '',
    ].join(' ')).includes(needle);
    return FAQ_GROUPS.map((g) => ({ ...g, items: g.items.filter(hit) })).filter((g) => g.items.length);
  }, [q]);
  const shown = groups.reduce((n, g) => n + g.items.length, 0);
  const filtering = !!q.trim();

  return (
    <div className="faq-page">
      <div className="page-head">
        <Img file={FAQ_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Câu hỏi thường gặp</h1>
          <p className="muted">Câu hỏi hay gặp của người chơi, trả lời ngắn gọn. Bấm vào câu hỏi để xem câu trả lời.</p>
        </div>
      </div>

      {total === 0 ? (
        <StateBox>Chưa có câu hỏi nào. Sẽ bổ sung sớm.</StateBox>
      ) : (
        <>
          <div className="toolbar">
            <label className="field grow">
              <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
              <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Lọc câu hỏi…" aria-label="Lọc câu hỏi" />
            </label>
          </div>
          {filtering && <p className="muted">{shown ? `${shown} / ${total} câu khớp “${q.trim()}”` : `Không có câu nào khớp “${q.trim()}”.`}</p>}
          {groups.map((g) => (
            <section key={g.title} className="panel">
              <h2>{g.title} <span className="muted small">({g.items.length})</span></h2>
              <div className="faq-list">
                {g.items.map((it) => (
                  // Đang lọc thì mở sẵn các câu khớp; key đổi để mở / đóng lại đúng khi bỏ lọc
                  <details key={`${filtering}-${it.q}`} className="faq" open={filtering}>
                    <summary>{it.q}</summary>
                    <div className="faq-answer">
                      <RichText text={it.a} resolver={resolver} />
                      {it.table && <RichTable table={it.table} resolver={resolver} />}
                      {it.after && <div className="tip-after"><RichText text={it.after} resolver={resolver} /></div>}
                      {it.anh && <RichImage anh={it.anh} />}
                      {it.nguon && (
                        <p className="faq-source">
                          Nguồn: <a href={it.nguon} target="_blank" rel="noopener noreferrer">{it.tenNguon ?? hostOf(it.nguon)}</a>
                        </p>
                      )}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </div>
  );
}

function hostOf(url: string): string {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}
