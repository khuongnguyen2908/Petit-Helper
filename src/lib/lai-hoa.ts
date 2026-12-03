import { useMemo } from 'react';
import { useJson, vals, qualityRank, type Row } from './data';
import type { FlowerSpeciesData } from '../components/HoaLai';

/** [hoa ra, hoa A, hoa B] — scripts/lay-du-lieu.mjs bước 3e đọc từ trang từng hoa lai trên wiki. A = B: 2 bông cùng màu. */
export type BreedRecipe = [string, string, string];

/** Màu gốc chỉ có khi mở vùng núi — theo người chơi (wiki chưa ghi), dùng gắn nhãn "Vùng núi". */
export const MOUNTAIN_FLOWERS = ['Teal Mooncycle Rose', 'Teal Lily', 'Teal Daisy', 'Green Sunflower', 'Red King Protea', 'Orange Amaryllis'];

/** Vùng của loài hoa (theo nguồn wiki của các màu gốc). */
export const REGIONS: { id: string; label: string; blurb: string }[] = [
  { id: 'Hexia', label: 'Hexia', blurb: 'Hạt màu gốc bán ở Glenn\'s Goods của hành tinh Hexia (hành tinh bạn bè Hexia cũng bán).' },
  { id: 'Taffeh', label: 'Taffeh', blurb: 'Hạt màu gốc bán ở Glenn\'s Goods của hành tinh Taffeh (hành tinh bạn bè Taffeh cũng bán).' },
  { id: 'Islets', label: 'Đảo Islet', blurb: 'Màu gốc gặp trên các đảo nhỏ khi đi Starsea Voyage.' },
  { id: '', label: 'Khác', blurb: '' },
];

export interface BreedSpecies extends FlowerSpeciesData { region: string; all: string[] }

/** Tên loài = các chữ cuối chung của mọi bông trong loài ("Pink Mooncycle Rose", "Mauve Mooncycle Rose" → "Mooncycle Rose"). */
function commonSuffix(names: string[]): string {
  const words = names.map((n) => n.split(' '));
  const out: string[] = [];
  for (let i = 1; ; i++) {
    const w = words[0][words[0].length - i];
    if (!w || words.some((ws) => ws[ws.length - i] !== w)) break;
    out.unshift(w);
  }
  return out.join(' ') || names[0];
}

/**
 * Chia hoa thành từng loài: hoa nào nối với nhau qua công thức lai thì chung một loài.
 * Màu gốc = hoa Common (có nguồn Hexia / Taffeh / Islets); công thức xếp màu dễ (Uncommon) trước, hiếm (Rare) sau.
 */
export function buildSpecies(items: Row[], recipes: BreedRecipe[]): BreedSpecies[] {
  const flowers = new Map(items.filter((r) => vals(r, 'category').includes('Flower')).map((r) => [r.page_name, r]));
  const parent = new Map<string, string>();
  const find = (x: string): string => {
    while (parent.get(x) !== x) x = parent.get(x)!;
    return x;
  };
  const add = (x: string) => { if (!parent.has(x)) parent.set(x, x); };
  for (const [r, a, b] of recipes) {
    [r, a, b].forEach(add);
    parent.set(find(a), find(r));
    parent.set(find(b), find(r));
  }
  const chains = new Map<string, string[]>();
  for (const x of parent.keys()) {
    const k = find(x);
    chains.set(k, [...(chains.get(k) ?? []), x]);
  }
  // Một loài có thể gồm vài nhánh lai không nối nhau (Lily: White + Yellow → Golden Yellow; Teal → Mauve → Black Velvet)
  // → gộp các nhánh cùng tên loài
  const groups = new Map<string, string[]>();
  for (const c of chains.values()) {
    const k = commonSuffix(c);
    groups.set(k, [...(groups.get(k) ?? []), ...c]);
  }
  const rank = (n: string) => qualityRank(flowers.get(n)?.quality);
  return [...groups.values()].map((all) => {
    const base = all.filter((n) => !recipes.some(([r]) => r === n))
      .sort((x, y) => Number(MOUNTAIN_FLOWERS.includes(x)) - Number(MOUNTAIN_FLOWERS.includes(y)) || x.localeCompare(y));
    const region = base.map((n) => vals(flowers.get(n) ?? ({} as Row), 'source')[0]).find(Boolean) ?? '';
    const cong = recipes.filter(([r]) => all.includes(r))
      .sort((x, y) => rank(x[0]) - rank(y[0]) || x[0].localeCompare(y[0]))
      .map(([r, a, b]) => [a, b, r] as [string, string, string]);
    return { loai: commonSuffix(all), hat: base, nui: base.find((n) => MOUNTAIN_FLOWERS.includes(n)), cong, region, all };
  }).sort((x, y) => x.loai.localeCompare(y.loai));
}

/** Dữ liệu lai hoa (tải items.json + lai-hoa.json). */
export function useBreeding() {
  const { data: items, error: e1 } = useJson<Row[]>('items.json');
  const { data: recipes, error: e2 } = useJson<BreedRecipe[]>('lai-hoa.json');
  const species = useMemo(() => (items && recipes ? buildSpecies(items, recipes) : undefined), [items, recipes]);
  return { species, recipes, error: e1 ?? e2 };
}
