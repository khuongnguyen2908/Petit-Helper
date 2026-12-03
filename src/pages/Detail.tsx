import { useEffect, useRef } from 'react';
import { useJson, vals, type Row } from '../lib/data';
import { href } from '../lib/router';
import type { Resolver } from '../lib/links';
import type { Section } from '../sections';
import { Img, QualityPill, CollectButton, LinkedList, WikiLink } from '../components/ui';

/** Bảng chi tiết một món (mở chồng lên danh sách). */
export function Detail({ section, row, name, resolver, onClose }: {
  section: Section; row: Row | undefined; name: string; resolver: Resolver; onClose: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', onKey);
    document.body.classList.add('no-scroll');
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('no-scroll'); };
  }, []);
  useEffect(() => {
    box.current?.focus();
    box.current?.scrollTo(0, 0);
  }, [name]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={name} tabIndex={-1} ref={box} onClick={(e) => e.stopPropagation()}>
        <button type="button" className="close-btn sheet-close" onClick={onClose} aria-label="Đóng">×</button>
        {!row ? (
          <div className="state">Không tìm thấy “{name}” trong {section.label.toLowerCase()}. <WikiLink title={name}>Tìm trên wiki</WikiLink></div>
        ) : (
          <>
            <div className="sheet-hero">
              <div className="sheet-img"><Img file={row.image} size={256} alt={row.page_name} /></div>
              <div className="sheet-title">
                <h2>{row.page_name}</h2>
                <div className="sheet-tags">
                  <QualityPill q={row.quality} />
                  {vals(row, 'category').map((c) => <span key={c} className="pill">{c}</span>)}
                </div>
                {row.description ? <p className="quote">{String(row.description)}</p> : null}
                <div className="sheet-actions">
                  <CollectButton section={section.id} name={row.page_name} />
                  <WikiLink title={row.page_name} />
                </div>
              </div>
            </div>
            <dl className="facts">
              {section.details.map((f) => {
                const text = f.get ? f.get(row) : '';
                const list = f.key ? vals(row, f.key) : [];
                if (!text && !list.length) return null;
                return (
                  <div key={f.label} className="fact">
                    <dt>{f.label}</dt>
                    <dd>{f.get ? text : f.link ? <LinkedList values={list} resolver={resolver} /> : list.join(', ')}</dd>
                  </div>
                );
              })}
            </dl>
            {section.file === 'sets' && <SetMembers row={row} />}
          </>
        )}
      </div>
    </div>
  );
}

/** Các món thuộc một bộ sưu tập (nội thất / quần áo theo "set", sinh vật theo "group"). */
function SetMembers({ row }: { row: Row }) {
  const kind = vals(row, 'type')[0] ?? '';
  const file = kind.startsWith('Creature') ? 'creatures' : kind.startsWith('Dress') ? 'clothing' : 'furniture';
  const id = file === 'creatures' ? 'sinh-vat' : file === 'clothing' ? 'quan-ao' : 'noi-that';
  const key = file === 'creatures' ? 'group' : 'set';
  const { data } = useJson<Row[]>(`${file}.json`);
  if (!data) return null;
  const members = data.filter((r) => vals(r, key).includes(row.page_name));
  if (!members.length) return null;
  return (
    <div className="members">
      <h3>Gồm {members.length} món</h3>
      <ul className="mini-grid">
        {members.map((m) => (
          <li key={m.page_name}>
            <a href={href(id, m.page_name)} title={m.page_name}>
              <Img file={m.image} size={64} alt={m.page_name} />
              <span>{m.page_name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
