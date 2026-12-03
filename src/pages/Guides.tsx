import { useJson, type PageIndexEntry, type WikiPage } from '../lib/data';
import { href } from '../lib/router';
import { useResolver } from '../lib/links';
import { GUIDE_SECTION } from '../sections';
import { Img, WikiLink, Loading } from '../components/ui';
import { WikiHtml } from '../components/WikiHtml';

/** Tên tiếng Việt + ảnh cho các trang hướng dẫn chính (tên gốc giữ nguyên tiếng Anh). */
const GUIDES: Record<string, { vi: string; icon: string; sub: string }> = {
  'Petit Planet': { vi: 'Giới thiệu game', icon: 'Luca Icon.png', sub: 'Petit Planet là gì, chơi thế nào' },
  'Version/1.0': { vi: 'Phiên bản 1.0', icon: 'Starsea Voyage Icon.png', sub: 'Nội dung bản ra mắt' },
  Crafting: { vi: 'Chế tạo', icon: 'DIY Bench Icon.png', sub: 'Bàn chế tạo và công thức' },
  Shop: { vi: 'Cửa hàng', icon: 'Glenn Icon.png', sub: 'Các cửa hàng và món bán' },
  'Luca Arbor': { vi: 'Luca Arbor', icon: 'Luca Icon.png', sub: 'Cây Luca và phần thưởng theo cấp' },
  'Starsea Voyage': { vi: 'Starsea Voyage', icon: 'Starsea Voyage Icon.png', sub: 'Hành trình biển sao' },
  'Loomix Footprints': { vi: 'Loomix Footprints', icon: 'Loomi Icon.png', sub: 'Dấu chân Loomix, nhiệm vụ' },
  'Omni-Gallery': { vi: 'Omni-Gallery', icon: 'Mors Icon.png', sub: 'Phòng trưng bày, quyên góp' },
  'Dress Up': { vi: 'Trang phục (wiki)', icon: 'Hardy Craftsman Top Icon.png', sub: 'Trang tổng hợp gốc của wiki' },
  Furniture: { vi: 'Nội thất (wiki)', icon: 'Hexia Meadow Rug Icon.png', sub: 'Trang tổng hợp gốc của wiki' },
  Creatures: { vi: 'Sinh vật (wiki)', icon: 'Kabuto Beetle Icon.png', sub: 'Trang tổng hợp gốc của wiki' },
  Dish: { vi: 'Món ăn (wiki)', icon: 'Aromatic Fruit Tea Icon.png', sub: 'Trang tổng hợp gốc của wiki' },
  Neighbors: { vi: 'Hàng xóm (wiki)', icon: 'Glenn Icon.png', sub: 'Trang tổng hợp gốc của wiki' },
};

export function Guides() {
  const { data: index } = useJson<Record<string, PageIndexEntry>>('pages/index.json');
  if (!index) return <Loading />;
  const guides = Object.entries(index).filter(([, e]) => e.kind === 'guide').map(([t]) => t);
  const groups = Object.entries(index).filter(([, e]) => e.kind === 'group').map(([t]) => t).sort();
  return (
    <div>
      <div className="page-head">
        <Img file={GUIDE_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Hướng dẫn</h1>
          <p className="muted">Các trang hướng dẫn lấy từ wiki, trình bày lại cho dễ đọc. Nội dung giữ tiếng Anh như bản gốc.</p>
        </div>
      </div>
      <ul className="tiles">
        {guides.map((t) => {
          const g = GUIDES[t] ?? { vi: t, icon: '', sub: '' };
          return (
            <li key={t}>
              <a className="tile" href={href('huong-dan', t)}>
                <Img file={g.icon} size={64} alt="" className="tile-icon" />
                <div>
                  <div className="tile-title">{g.vi}</div>
                  <div className="tile-sub">{g.vi !== t ? `${t} — ` : ''}{g.sub}</div>
                </div>
              </a>
            </li>
          );
        })}
      </ul>
      {groups.length > 0 && (
        <section className="panel">
          <h2>Nhóm sinh vật theo mùa / khu vực</h2>
          <div className="chips">
            {groups.map((t) => <a key={t} className="chip" href={href('trang', t)}>{t}</a>)}
          </div>
        </section>
      )}
    </div>
  );
}

/** Hiện một trang wiki đã tải về (hướng dẫn, nhóm sinh vật…). */
export function WikiPageView({ title, back }: { title: string; back: { label: string; to: string } }) {
  const { data: index } = useJson<Record<string, PageIndexEntry>>('pages/index.json');
  const slug = index?.[title]?.slug;
  const { data: page, error } = useJson<WikiPage>(slug ? `pages/${slug}.json` : null);
  const resolver = useResolver();
  if (!index) return <Loading />;
  if (!slug) {
    return (
      <div className="state">
        Web chưa có trang “{title}”. <WikiLink title={title}>Mở trên wiki</WikiLink>
      </div>
    );
  }
  if (error) return <div className="state error">Không tải được trang: {error}</div>;
  if (!page) return <Loading />;
  const g = GUIDES[title];
  return (
    <article className="wiki-page">
      <a className="back" href={back.to}>← {back.label}</a>
      <div className="page-head">
        {g && <Img file={g.icon} size={64} alt="" className="page-icon" />}
        <div>
          <h1>{g?.vi ?? title}</h1>
          {g && g.vi !== title && <p className="muted">{title}</p>}
        </div>
        <WikiLink title={page.wikiTitle} />
      </div>
      <div className="panel">
        <WikiHtml html={page.html} resolver={resolver} />
      </div>
    </article>
  );
}
