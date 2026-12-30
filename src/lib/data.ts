import { useEffect, useState } from 'react';

export const WIKI = 'https://petitplanet.wiki';
const CDN = 'https://cdn.petitplanet.wiki';
const BASE = import.meta.env.BASE_URL;

export type Row = Record<string, unknown> & { page_name: string; image?: string };

export interface Countdown {
  title: string;
  link: string | null;
  event: string | null;
  start: string;
  end: string | null;
}
export interface Meta {
  source: string;
  sourceName: string;
  license: string;
  licenseUrl: string;
  dataUpdatedAt: string;
  counts: Record<string, number>;
  countdowns: Countdown[];
}
export interface PageIndexEntry { slug: string; revid: number; kind: 'guide' | 'neighbor' | 'group' | 'event' }
export interface WikiPage { title: string; wikiTitle: string; revid: number; html: string }

const cache = new Map<string, Promise<unknown>>();

export function loadJson<T>(file: string): Promise<T> {
  if (!cache.has(file)) {
    const p = fetch(`${BASE}data/${file}`).then((r) => {
      if (!r.ok) throw new Error(`Không tải được ${file} (${r.status})`);
      return r.json();
    });
    p.catch(() => cache.delete(file));
    cache.set(file, p);
  }
  return cache.get(file) as Promise<T>;
}

/** Tải một file dữ liệu; trả về undefined khi đang tải, null khi lỗi. */
export function useJson<T>(file: string | null): { data: T | undefined; error: string | null } {
  const [state, setState] = useState<{ file: string | null; data: T | undefined; error: string | null }>({ file, data: undefined, error: null });
  useEffect(() => {
    if (!file) return;
    let alive = true;
    loadJson<T>(file).then(
      (data) => alive && setState({ file, data, error: null }),
      (e: Error) => alive && setState({ file, data: undefined, error: e.message }),
    );
    return () => { alive = false; };
  }, [file]);
  return state.file === file ? { data: state.data, error: state.error } : { data: undefined, error: null };
}

/** Link ảnh trên máy chủ ảnh của wiki. width: cỡ thu nhỏ (px). */
export function imageUrl(file: string | undefined, width?: number): string | null {
  if (!file) return null;
  const name = encodeURIComponent(file.trim().replace(/ /g, '_')).replace(/%2C/g, ',').replace(/%28/g, '(').replace(/%29/g, ')');
  return width ? `${CDN}/thumb/${name}/${width}px-${name}` : `${CDN}/${name}`;
}

/**
 * Các link thử lần lượt cho một ảnh hiển thị cỡ `size` px.
 * Máy chủ ảnh của wiki KHÔNG tự thu nhỏ theo yêu cầu: chỉ có sẵn các cỡ mà trang wiki đang dùng (hay gặp 60, 120, 180, 250, 300),
 * mỗi ảnh một khác; cỡ không có → 404. Nên thử cỡ hay có trước, hỏng thì cỡ kế, cuối cùng ảnh gốc (luôn có, nhưng nặng 65–165KB).
 */
export function imageCandidates(file: string | undefined, size: number): string[] {
  if (!file) return [];
  // Ảnh banner lớn: wiki thường chỉ có bản 800px (ảnh gốc có thể > 1MB)
  const widths = size <= 64 ? [60, 120] : size <= 128 ? [120, 180, 250] : size <= 256 ? [250, 300] : size >= 600 ? [800] : [];
  return [...widths.map((w) => imageUrl(file, w)!), imageUrl(file)!];
}

export function wikiUrl(title: string): string {
  return `${WIKI}/${encodeURIComponent(title.replace(/ /g, '_')).replace(/%2F/g, '/').replace(/%3A/g, ':')}`;
}

/** Giá trị của một trường dưới dạng mảng chữ (tách dấu ";" của wiki, gộp tên trùng kiểu số ít / số nhiều). */
export function vals(row: Row, key: string): string[] {
  const v = row[key];
  if (v == null || v === '') return [];
  const arr = Array.isArray(v) ? v : [v];
  return arr.flatMap((x) => String(x).split(';')).map((x) => normalize(key, x.trim())).filter(Boolean);
}

const ALIASES: Record<string, string> = {
  'Shore-Dweller': 'Shore-Dwellers',
  'Signature Dish': 'Signature Dishes',
  'All Weather': 'Any Weather',
  Others: 'Other',
  'Internal Fixtures': 'Interior Fixtures',
};
/**
 * Món ăn: wiki đổi chữ phân loại (12/2026) "Everyday Dishes" → "Simple", "Signature Dishes" → "Signature"…,
 * loại "Veggie" → "Vegetarian Dish", "Mixed" → "Mixed Dish". Gộp về tên cũ để chia cấp (cap-nau-an.ts),
 * từ điển dịch, bộ lọc và quà hàng xóm ("Veggie") vẫn chạy. Chỉ áp cho đúng trường, vì chữ ngắn có thể trùng nơi khác.
 */
const DISH_TYPES = { 'Vegetarian Dish': 'Veggie', 'Mixed Dish': 'Mixed' };
const FIELD_ALIASES: Record<string, Record<string, string>> = {
  category: { Simple: 'Everyday Dishes', Signature: 'Signature Dishes', Banquet: 'Banquet Dishes', Secret: 'Secret Dishes' },
  type: DISH_TYPES,
  // Quà hàng xóm: từ 30/12/2026 wiki cũng ghi tên mới (Rebella "Vegetarian Dish")
  likes: DISH_TYPES, loves: DISH_TYPES, dislikes: DISH_TYPES,
};
function normalize(key: string, v: string): string {
  return FIELD_ALIASES[key]?.[v] ?? ALIASES[v] ?? v;
}

export function str(row: Row, key: string): string {
  return vals(row, key).join(', ');
}

// ---------- Độ hiếm ----------
const QUALITY: Record<string, { rank: number; tone: string }> = {
  Common: { rank: 1, tone: 'gray' },
  Gray: { rank: 1, tone: 'gray' },
  Uncommon: { rank: 2, tone: 'green' },
  Green: { rank: 2, tone: 'green' },
  Rare: { rank: 3, tone: 'blue' },
  Blue: { rank: 3, tone: 'blue' },
  Purple: { rank: 4, tone: 'purple' },
  Stellar: { rank: 4, tone: 'purple' },
  Gold: { rank: 5, tone: 'gold' },
  Miracle: { rank: 6, tone: 'miracle' },
};
export function qualityTone(q: unknown): string {
  return QUALITY[String(q)]?.tone ?? 'none';
}
export function qualityRank(q: unknown): number {
  return QUALITY[String(q)]?.rank ?? 0;
}

export function numberOf(row: Row, key: string): number | null {
  const v = vals(row, key).map(Number).filter((n) => !Number.isNaN(n));
  return v.length ? Math.max(...v) : null;
}

/** "14 / 15 / 18" → "14 – 18" cho giá bán / điểm nhiều mức. */
export function range(row: Row, key: string): string {
  const v = vals(row, key).map(Number).filter((n) => !Number.isNaN(n));
  if (!v.length) return '';
  const lo = Math.min(...v), hi = Math.max(...v);
  return lo === hi ? fmt(lo) : `${fmt(lo)} – ${fmt(hi)}`;
}
export function fmt(n: number): string {
  return n.toLocaleString('vi-VN');
}

/** Bỏ dấu + chữ thường để tìm kiếm. */
export function fold(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();
}
