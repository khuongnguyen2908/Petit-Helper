import { useEffect, useRef } from 'react';
import { useJson, vals, type Row, type PageIndexEntry } from '../lib/data';
import { href, go, filterHref } from '../lib/router';
import { reportHref } from '../lib/gop-y';
import type { Resolver } from '../lib/links';
import { useT } from '../lib/lang';
import { BREED_SECTION, GUIDE_SECTION, COOK_SECTION, type Section } from '../sections';
import type { BreedRecipe } from '../lib/lai-hoa';
import { FlowerRecipes } from '../components/HoaLai';
import { DishRecipe, slotsOf } from '../components/NauAn';
import { Ten } from '../components/Ten';
import { Img, QualityPill, CollectButton, WikiLink, StateBox } from '../components/ui';

/** Bảng chi tiết một món (mở chồng lên danh sách). */
export function Detail({ section, row, name, resolver, query, onClose }: {
  section: Section; row: Row | undefined; name: string; resolver: Resolver; query: URLSearchParams; onClose: () => void;
}) {
  const t = useT();
  const groupPage = useGroupPage();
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

  // Bấm sang món khác cùng mục (vd món trong bộ): thay chi tiết đang mở, không chồng thêm lịch sử
  // → nút × vẫn đưa về đúng danh sách. Giữ nguyên bộ lọc đang có.
  const onSheetClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const a = (e.target as HTMLElement).closest('a');
    const to = a?.getAttribute('href');
    const prefix = href(section.id) + '/';
    if (!to || !to.startsWith(prefix) || e.ctrlKey || e.metaKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const q = query.toString();
    go(to.split('?')[0] + (q ? '?' + q : ''), true);
  };
  const filterKeys = new Set(section.filters.map((f) => f.key));

  return (
    <div className="overlay" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={name} tabIndex={-1} ref={box} onClick={onSheetClick}>
        <button type="button" className="close-btn sheet-close" onClick={onClose} aria-label="Đóng">×</button>
        {!row ? (
          <StateBox>Không tìm thấy “{name}” trong {section.label.toLowerCase()}. <WikiLink title={name}>Tìm trên wiki</WikiLink></StateBox>
        ) : (
          <>
            <div className="sheet-hero">
              <div className="sheet-img"><Img file={row.image} size={256} alt={row.page_name} missing="gardevoir" /></div>
              <div className="sheet-title">
                <h2><Ten name={row.page_name} /></h2>
                <div className="sheet-tags">
                  <QualityPill q={row.quality} />
                  {vals(row, 'category').map((c) => <span key={c} className="pill">{t(c)}</span>)}
                </div>
                {row.description ? <p className="quote">{t(String(row.description))}</p> : null}
                <div className="sheet-actions">
                  <CollectButton section={section.id} name={row.page_name} />
                  <WikiLink title={row.page_name} />
                  <a className="report-link" href={reportHref(section.id, row.page_name)}>Báo dữ liệu sai</a>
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
                    <dd>{f.get ? text : list.map((v, i) => {
                      // Có trang riêng trong web → mở trang đó; không thì mở danh sách lọc theo giá trị này
                      const to = (f.link && resolver.resolve(v)) || (f.key && filterKeys.has(f.key) ? filterHref(section.id, f.key, v) : null);
                      return (
                        <span key={v + i}>
                          {i > 0 && ', '}
                          {to ? <a href={to} title={to.includes('?') ? `Xem mọi món có “${t(v)}”` : undefined}>{t(v)}</a> : t(v)}
                          {f.key === 'group' && groupPage(v) && (
                            <> · <a className="small" href={groupPage(v)!} title={`Bảng đầy đủ các sinh vật của bộ “${v}”`}>bảng đầy đủ</a></>
                          )}
                        </span>
                      );
                    })}</dd>
                  </div>
                );
              })}
            </dl>
            {section.file === 'dishes' && slotsOf(row).length > 0 && (
              <div className="members">
                <h3>Công thức</h3>
                <DishRecipe row={row} resolver={resolver} />
                <p className="muted small">Ô viền nét đứt là nhóm: nguyên liệu nào trong nhóm cũng được. Xem mọi công thức ở <a href={href(COOK_SECTION.id)}>trang Nấu ăn</a>.</p>
              </div>
            )}
            {section.file === 'sets' && <SetMembers row={row} />}
            {section.file === 'items' && vals(row, 'category').includes('Flower') && <FlowerBreedInfo name={row.page_name} resolver={resolver} />}
          </>
        )}
      </div>
    </div>
  );
}

/** Hoa: công thức lai ra bông này và các công thức dùng bông này (lai-hoa.json). */
function FlowerBreedInfo({ name, resolver }: { name: string; resolver: Resolver }) {
  const { data } = useJson<BreedRecipe[]>('lai-hoa.json');
  if (!data) return null;
  const toAbr = ([r, a, b]: BreedRecipe): [string, string, string] => [a, b, r];
  const from = data.filter(([r]) => r === name).map(toAbr);
  const uses = data.filter(([, a, b]) => a === name || b === name).map(toAbr);
  if (!from.length && !uses.length) return null;
  return (
    <div className="members">
      {from.length > 0 && (<><h3>Lai từ</h3><FlowerRecipes list={from} resolver={resolver} mark={name} /></>)}
      {uses.length > 0 && (<><h3>Dùng để lai ra</h3><FlowerRecipes list={uses} resolver={resolver} mark={name} /></>)}
      <p className="muted small">Xem mọi công thức ở <a href={href(BREED_SECTION.id)}>trang Lai hoa</a>.</p>
    </div>
  );
}

/** Trang nhóm sinh vật (wiki, đã dịch) của một bộ: tên bộ → đường dẫn #/huong-dan/<tên>, không có trang thì null. */
function useGroupPage(): (name: string) => string | null {
  const { data } = useJson<Record<string, PageIndexEntry>>('pages/index.json');
  return (name) => (data?.[name]?.kind === 'group' ? href(GUIDE_SECTION.id, name) : null);
}

/** Các món thuộc một bộ sưu tập (nội thất / quần áo theo "set", sinh vật theo "group"). */
function SetMembers({ row }: { row: Row }) {
  const kind = vals(row, 'type')[0] ?? '';
  const file = kind.startsWith('Creature') ? 'creatures' : kind.startsWith('Dress') ? 'clothing' : 'furniture';
  const id = file === 'creatures' ? 'sinh-vat' : file === 'clothing' ? 'quan-ao' : 'noi-that';
  const key = file === 'creatures' ? 'group' : 'set';
  const { data } = useJson<Row[]>(`${file}.json`);
  const groupPage = useGroupPage();
  if (!data) return null;
  const members = data.filter((r) => vals(r, key).includes(row.page_name));
  if (!members.length) return null;
  return (
    <div className="members">
      <h3>Gồm {members.length} món</h3>
      {file === 'creatures' && groupPage(row.page_name) && (
        <p className="muted small">Xem bảng đầy đủ (nơi sống, mùa, giờ, thời tiết…) ở <a href={groupPage(row.page_name)!}>trang nhóm {row.page_name}</a>.</p>
      )}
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
