import { useMemo } from 'react';
import { useJson, type PageIndexEntry } from './data';
import { href } from './router';
import { sectionByFile, NEIGHBOR_SECTION } from '../sections';

/** [tên, bảng, ảnh, độ hiếm] — sinh ra bởi scripts/lay-du-lieu.mjs */
export type SearchEntry = [string, string, string, string];

/** Trang tổng của wiki → mục của web (scripts/lay-du-lieu.mjs bỏ qua các trang này vì quá nặng). */
const HUB_PAGES: Record<string, string> = {
  furniture: 'noi-that', dish: 'mon-an', dishes: 'mon-an',
  'clothing items': 'quan-ao', items: 'vat-pham', sets: 'bo-suu-tap', 'furniture set': 'bo-suu-tap',
};

export function routeForFile(file: string, name: string): string {
  if (file === 'neighbors') return href(NEIGHBOR_SECTION.id, name);
  const s = sectionByFile(file);
  return s ? href(s.id, name) : href('trang', name);
}

export interface Resolver {
  ready: boolean;
  entries: SearchEntry[];
  /** Đường dẫn trong web cho một tên trang wiki, hoặc null nếu web chưa có trang đó. */
  resolve: (title: string) => string | null;
  entry: (title: string) => SearchEntry | undefined;
}

export function useResolver(): Resolver {
  const { data: search } = useJson<SearchEntry[]>('search.json');
  const { data: pages } = useJson<Record<string, PageIndexEntry>>('pages/index.json');
  const { data: aliases } = useJson<RenameEntry[]>('doi-ten.json');
  return useMemo(() => {
    const byName = new Map<string, SearchEntry>();
    // Ưu tiên bảng đầu tiên gặp (hàng xóm / nội thất trùng tên bộ…): bộ sưu tập để sau
    for (const e of search ?? []) {
      const k = e[0].toLowerCase();
      if (!byName.has(k) || byName.get(k)![1] === 'sets') byName.set(k, e);
    }
    // Tên cũ của món wiki đã đổi tên → món tên mới (link cũ trong mẹo, bộ sưu tập, banner… vẫn mở được)
    for (const [oldName, newName] of aliases ?? []) {
      const e = byName.get(newName.toLowerCase());
      if (e && !byName.has(oldName.toLowerCase())) byName.set(oldName.toLowerCase(), e);
    }
    const pageNames = new Map(Object.keys(pages ?? {}).map((t) => [t.toLowerCase(), t]));
    return {
      ready: !!search && !!pages,
      entries: search ?? [],
      entry: (t) => byName.get(t.toLowerCase()),
      resolve: (title) => {
        const t = title.replace(/_/g, ' ').trim();
        const e = byName.get(t.toLowerCase());
        if (e) return routeForFile(e[1], e[0]);
        const p = pageNames.get(t.toLowerCase());
        if (p) return pages![p].kind === 'guide' ? href('huong-dan', p) : pages![p].kind === 'event' ? href('su-kien', p) : href('trang', p);
        // Trang tổng của wiki mà web không lấy về (nội dung đã có ở mục tương ứng)
        const hub = HUB_PAGES[t.toLowerCase()];
        if (hub) return href(hub);
        return null;
      },
    };
  }, [search, pages, aliases]);
}

/** [tên cũ, tên mới, bảng] — món wiki đã đổi tên (scripts/lay-du-lieu.mjs → doi-ten.json) */
export type RenameEntry = [string, string, string];
