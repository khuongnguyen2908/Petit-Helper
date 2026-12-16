import { useEffect } from 'react';
import { useRoute, href } from './lib/router';
import { useJson } from './lib/data';
import { useCollected, keyOf, renameCollected } from './lib/collected';
import type { RenameEntry } from './lib/links';
import { sectionById, sectionByFile, BANNER_SECTION, CODE_SECTION, NEIGHBOR_SECTION, GUIDE_SECTION, TIPS_SECTION, FAQ_SECTION, BREED_SECTION, COOK_SECTION, STARSEA_SECTION, SYNC_SECTION, FEEDBACK_SECTION, INFO_SECTION } from './sections';
import { Layout } from './components/Layout';
import { Home } from './pages/Home';
import { Collection } from './pages/Collection';
import { Neighbors, NeighborDetail } from './pages/Neighbors';
import { Guides, WikiPageView } from './pages/Guides';
import { AoCa8Ho, AO_CA_SLUG, AO_CA_TITLE } from './pages/AoCa8Ho';
import { Search } from './pages/Search';
import { Tips } from './pages/Tips';
import { Faq } from './pages/Faq';
import { FlowerBreeding } from './pages/FlowerBreeding';
import { Cooking } from './pages/Cooking';
import { StarseaSnowfall } from './pages/StarseaSnowfall';
import { About } from './pages/About';
import { Sync } from './pages/Sync';
import { Feedback } from './pages/Feedback';
import { Banners, BannerDetail } from './pages/Banners';
import { Codes } from './pages/Codes';
import { EVENT_ROUTE } from './components/EventSlider';

export function App() {
  const { parts, query } = useRoute();
  const [head = '', sub] = parts;
  const rest = parts.slice(1).join('/'); // tên trang có thể chứa "/" (vd "Version/1.0")
  const section = sectionById(head);

  // "Đã có" ghi theo tên cũ của món wiki đã đổi tên → chuyển sang tên mới (chạy lại khi danh sách đổi, vd vừa tải từ máy chủ đồng bộ)
  const { data: renames } = useJson<RenameEntry[]>('doi-ten.json');
  const collected = useCollected();
  useEffect(() => {
    if (!renames?.length || !collected.size) return;
    const map = new Map<string, string>();
    for (const [o, n, file] of renames) {
      const s = sectionByFile(file);
      if (s) map.set(keyOf(s.id, o), keyOf(s.id, n));
    }
    renameCollected(map);
  }, [renames, collected]);

  // Đổi trang (không phải mở / đóng bảng chi tiết) thì cuộn lên đầu
  const pageKey = section ? head : parts.join('/');
  useEffect(() => { window.scrollTo(0, 0); }, [pageKey]);

  let page;
  if (section) page = <Collection key={section.id} section={section} selected={sub ? rest : undefined} query={query} />;
  else if (head === NEIGHBOR_SECTION.id) page = sub ? <NeighborDetail name={rest} /> : <Neighbors />;
  else if (head === BANNER_SECTION.id) page = sub ? <BannerDetail name={rest} /> : <Banners />;
  else if (head === CODE_SECTION.id) page = <Codes />;
  else if (head === GUIDE_SECTION.id && rest === AO_CA_SLUG) page = <AoCa8Ho />;
  else if (head === GUIDE_SECTION.id) page = sub ? <WikiPageView title={rest} back={{ label: 'Hướng dẫn', to: href('huong-dan') }} /> : <Guides />;
  else if (head === EVENT_ROUTE && sub) page = <WikiPageView title={rest} back={{ label: 'Trang chủ', to: href() }} />;
  else if (head === 'trang' && sub) page = <WikiPageView title={rest} back={{ label: 'Hướng dẫn', to: href('huong-dan') }} />;
  else if (head === TIPS_SECTION.id) page = <Tips query={query} />;
  else if (head === FAQ_SECTION.id) page = <Faq query={query} />;
  else if (head === BREED_SECTION.id) page = <FlowerBreeding query={query} />;
  else if (head === COOK_SECTION.id) page = <Cooking query={query} />;
  else if (head === STARSEA_SECTION.id) page = <StarseaSnowfall query={query} />;
  else if (head === INFO_SECTION.id) page = <About />;
  else if (head === SYNC_SECTION.id) page = <Sync />;
  else if (head === FEEDBACK_SECTION.id) page = <Feedback query={query} />;
  else if (head === 'tim') page = <Search q={query.get('q') ?? ''} />;
  else page = <Home />;

  useEffect(() => {
    const titles: Record<string, string> = { [NEIGHBOR_SECTION.id]: 'Hàng xóm', [BANNER_SECTION.id]: 'Banner', [CODE_SECTION.id]: 'Code game', [GUIDE_SECTION.id]: 'Hướng dẫn', [TIPS_SECTION.id]: 'Mẹo chơi', [FAQ_SECTION.id]: 'Câu hỏi thường gặp', [BREED_SECTION.id]: 'Lai hoa', [COOK_SECTION.id]: 'Nấu ăn', [STARSEA_SECTION.id]: 'Starsea mùa Tuyết Rơi', [INFO_SECTION.id]: 'Thông tin', [SYNC_SECTION.id]: 'Đồng bộ', [FEEDBACK_SECTION.id]: 'Góp ý', tim: 'Tìm kiếm' };
    const t = head === GUIDE_SECTION.id && rest === AO_CA_SLUG ? AO_CA_TITLE : sub ? (head === BANNER_SECTION.id ? rest.replace(/\/(\d{4})-(\d{2})-(\d{2})$/, ' ($3/$2/$1)') : rest) : section?.label ?? titles[head];
    document.title = t ? `${t} — Petit Helper` : 'Petit Helper — Tra cứu Petit Planet';
  }, [head, sub, rest, section]);

  return <Layout current={head}>{page}</Layout>;
}
