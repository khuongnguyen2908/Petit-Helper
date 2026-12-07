import { useEffect, useMemo, useState } from 'react';
import { fold } from '../lib/data';
import { go, href, withQuery } from '../lib/router';
import { useResolver } from '../lib/links';
import { useBreeding, REGIONS } from '../lib/lai-hoa';
import { BREED_SECTION } from '../sections';
import { FlowerSpecies, Layouts } from '../components/HoaLai';
import { XEP_HOA } from '../noi-dung/meo';
import { Img, Loading, ErrorBox } from '../components/ui';

/**
 * Trang Lai hoa (#/lai-hoa): mọi loài hoa có công thức lai trên wiki, chia theo vùng.
 * Dữ liệu: lai-hoa.json (script lấy mỗi ngày) + items.json. Chữ lọc nằm trên đường dẫn (?q=) như trang Mẹo.
 */
export function FlowerBreeding({ query }: { query: URLSearchParams }) {
  const resolver = useResolver();
  const { species, recipes, error } = useBreeding();
  const q = query.get('q') ?? '';
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);
  useEffect(() => {
    if (text === q) return;
    const t = setTimeout(() => go(withQuery(href(BREED_SECTION.id), text ? new URLSearchParams([['q', text]]) : ''), true), 250);
    return () => clearTimeout(t);
  }, [text, q]);

  const needle = fold(q.trim());
  const shown = useMemo(
    () => (species ?? []).filter((s) => !needle || fold([s.loai, ...s.all].join(' ')).includes(needle)),
    [species, needle],
  );

  return (
    <div className="tips-page">
      <div className="page-head">
        <Img file={BREED_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Lai hoa</h1>
          <p className="muted">
            Công thức lai của mọi loài hoa, lấy từ wiki mỗi ngày. Trồng hai bông trong công thức sát cạnh nhau, chừa ô trống bên cạnh rồi tưới nước
            — xem cách lai ở <a href={withQuery(href('meo'), new URLSearchParams([['q', 'lai hoa']]))}>mục Mẹo</a>. Bấm vào bông hoa để xem chi tiết.
          </p>
        </div>
      </div>

      <details className="panel skill-box breed-howto">
        <summary><b>Cách xếp hoa để lai</b></summary>
        <p className="muted">Theo người chơi, wiki chưa ghi.</p>
        <Layouts data={XEP_HOA} resolver={resolver} />
      </details>

      <div className="toolbar">
        <label className="field grow">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Lọc theo tên hoa… (vd: Lily, Violet)" aria-label="Lọc theo tên hoa" />
        </label>
      </div>

      {error ? <ErrorBox error={error} /> : !species ? <Loading /> : (
        <>
          <p className="muted">
            {needle
              ? (shown.length ? `${shown.length} / ${species.length} loài khớp “${q.trim()}”.` : `Không có loài hoa nào khớp “${q.trim()}”.`)
              : `${species.length} loài hoa, ${recipes?.length ?? 0} công thức lai.`}
            {' '}Nhãn <span className="flower-tag">Vùng núi</span>: theo người chơi, cần mở vùng núi (cây Luca Arbor cấp 13) mới có.
          </p>
          {REGIONS.map((reg) => {
            const list = shown.filter((s) => (REGIONS.some((r) => r.id === s.region) ? s.region : '') === reg.id);
            if (!list.length) return null;
            return (
              <section key={reg.label} className="panel">
                <h2>{reg.label} <span className="muted small">({list.length} loài)</span></h2>
                {reg.blurb && <p className="muted group-blurb">{reg.blurb}</p>}
                <FlowerSpecies list={list} resolver={resolver} baseLabel="Màu gốc" />
              </section>
            );
          })}
        </>
      )}
    </div>
  );
}
