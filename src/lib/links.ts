import { useMemo } from 'react';
import { useJson, type PageIndexEntry } from './data';
import { href } from './router';
import { sectionByFile, NEIGHBOR_SECTION } from '../sections';

/** [tên, bảng, ảnh, độ hiếm] — sinh ra bởi scripts/lay-du-lieu.mjs */
export type SearchEntry = [string, string, string, string];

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
  return useMemo(() => {
    const byName = new Map<string, SearchEntry>();
    // Ưu tiên bảng đầu tiên gặp (hàng xóm / nội thất trùng tên bộ…): bộ sưu tập để sau
    for (const e of search ?? []) {
      const k = e[0].toLowerCase();
      if (!byName.has(k) || byName.get(k)![1] === 'sets') byName.set(k, e);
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
        if (p) return pages![p].kind === 'guide' ? href('huong-dan', p) : href('trang', p);
        return null;
      },
    };
  }, [search, pages]);
}
