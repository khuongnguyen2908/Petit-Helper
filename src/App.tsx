import { useEffect } from 'react';
import { useRoute, href } from './lib/router';
import { sectionById, BANNER_SECTION, NEIGHBOR_SECTION, GUIDE_SECTION, TIPS_SECTION, FAQ_SECTION, SYNC_SECTION, INFO_SECTION } from './sections';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Collection } from './pages/Collection';
import { Neighbors, NeighborDetail } from './pages/Neighbors';
import { Guides, WikiPageView } from './pages/Guides';
import { Search } from './pages/Search';
import { Tips } from './pages/Tips';
import { Faq } from './pages/Faq';
import { About } from './pages/About';
import { Sync } from './pages/Sync';
import { Banners, BannerDetail } from './pages/Banners';

export function App() {
  const { parts, query } = useRoute();
  const [head = '', sub] = parts;
  const rest = parts.slice(1).join('/'); // tên trang có thể chứa "/" (vd "Version/1.0")
  const section = sectionById(head);

  // Đổi trang (không phải mở / đóng bảng chi tiết) thì cuộn lên đầu
  const pageKey = section ? head : parts.join('/');
  useEffect(() => { window.scrollTo(0, 0); }, [pageKey]);

  let page;
  if (section) page = <Collection key={section.id} section={section} selected={sub ? rest : undefined} query={query} />;
  else if (head === NEIGHBOR_SECTION.id) page = sub ? <NeighborDetail name={rest} /> : <Neighbors />;
  else if (head === BANNER_SECTION.id) page = sub ? <BannerDetail name={rest} /> : <Banners />;
  else if (head === GUIDE_SECTION.id) page = sub ? <WikiPageView title={rest} back={{ label: 'Hướng dẫn', to: href('huong-dan') }} /> : <Guides />;
  else if (head === 'trang' && sub) page = <WikiPageView title={rest} back={{ label: 'Hướng dẫn', to: href('huong-dan') }} />;
  else if (head === TIPS_SECTION.id) page = <Tips query={query} />;
  else if (head === FAQ_SECTION.id) page = <Faq query={query} />;
  else if (head === INFO_SECTION.id) page = <About />;
  else if (head === SYNC_SECTION.id) page = <Sync />;
  else if (head === 'tim') page = <Search q={query.get('q') ?? ''} />;
  else page = <Home />;

  useEffect(() => {
    const titles: Record<string, string> = { [NEIGHBOR_SECTION.id]: 'Hàng xóm', [BANNER_SECTION.id]: 'Banner', [GUIDE_SECTION.id]: 'Hướng dẫn', [TIPS_SECTION.id]: 'Mẹo chơi', [FAQ_SECTION.id]: 'Câu hỏi thường gặp', [INFO_SECTION.id]: 'Thông tin', [SYNC_SECTION.id]: 'Đồng bộ', tim: 'Tìm kiếm' };
    const t = sub ? (head === BANNER_SECTION.id ? rest.replace(/\/(\d{4})-(\d{2})-(\d{2})$/, ' ($3/$2/$1)') : rest) : section?.label ?? titles[head];
    document.title = t ? `${t} — Petit Helper` : 'Petit Helper — Tra cứu Petit Planet';
  }, [head, sub, rest, section]);

  return <Layout current={head}>{page}</Layout>;
}
