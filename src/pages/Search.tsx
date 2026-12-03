import { useMemo, useState, useEffect } from 'react';
import { fold } from '../lib/data';
import { go } from '../lib/router';
import { useResolver, routeForFile } from '../lib/links';
import { SECTIONS, NEIGHBOR_SECTION } from '../sections';
import { Img, QualityPill, Loading, StateBox } from '../components/ui';

const LABEL: Record<string, string> = Object.fromEntries([
  ...SECTIONS.map((s) => [s.file, s.label]),
  [NEIGHBOR_SECTION.file, NEIGHBOR_SECTION.label],
]);
const ORDER = [...SECTIONS.map((s) => s.file), NEIGHBOR_SECTION.file];

export function Search({ q: initial }: { q: string }) {
  const resolver = useResolver();
  const [q, setQ] = useState(initial);
  useEffect(() => setQ(initial), [initial]);

  const groups = useMemo(() => {
    const needle = fold(q.trim());
    if (!needle) return [];
    const hits = resolver.entries
      .filter((e) => fold(e[0]).includes(needle))
      .sort((a, b) => Number(!fold(a[0]).startsWith(needle)) - Number(!fold(b[0]).startsWith(needle)) || a[0].localeCompare(b[0]));
    const by = new Map<string, typeof hits>();
    for (const h of hits) by.set(h[1], [...(by.get(h[1]) ?? []), h]);
    return ORDER.filter((f) => by.has(f)).map((f) => ({ file: f, hits: by.get(f)! }));
  }, [q, resolver.entries]);

  const total = groups.reduce((n, g) => n + g.hits.length, 0);

  return (
    <div>
      <div className="page-head">
        <div>
          <h1>Tìm kiếm</h1>
          <p className="muted">Tìm theo tên trong mọi mục (tên đồ bằng tiếng Anh như trong game).</p>
        </div>
      </div>
      <form className="toolbar" onSubmit={(e) => { e.preventDefault(); go(`#/tim?q=${encodeURIComponent(q)}`, true); }}>
        <div className="field grow">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ví dụ: Kabuto, Rug, Tea…" aria-label="Tìm kiếm" />
        </div>
      </form>
      {!resolver.ready ? <Loading /> : !q.trim() ? null : total === 0 ? (
        <StateBox>Không tìm thấy “{q}”. Thử từ khác ngắn hơn (tên tiếng Anh).</StateBox>
      ) : (
        <>
          <p className="muted">{total} kết quả</p>
          {groups.map((g) => (
            <section key={g.file} className="panel">
              <h2>{LABEL[g.file] ?? g.file} <span className="muted small">({g.hits.length})</span></h2>
              <ul className="list">
                {g.hits.slice(0, 50).map(([name, file, image, quality]) => (
                  <li key={file + name}>
                    <a href={routeForFile(file, name)}>
                      <Img file={image} size={64} alt={name} className="list-img" missing="gardevoir" />
                      <span className="list-name">{name}</span>
                      <QualityPill q={quality} />
                    </a>
                  </li>
                ))}
              </ul>
              {g.hits.length > 50 && <p className="muted small">…và {g.hits.length - 50} kết quả nữa. Gõ cụ thể hơn để thu hẹp.</p>}
            </section>
          ))}
        </>
      )}
    </div>
  );
}
