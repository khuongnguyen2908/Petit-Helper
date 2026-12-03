import { useSyncExternalStore } from 'react';

/**
 * Đồ "Đã có" — lưu trong trình duyệt (localStorage).
 * Nếu người dùng bật mã đồng bộ (src/lib/dong-bo.ts) thì danh sách được gửi lên máy chủ đồng bộ, không gửi đi đâu khác.
 */
const KEY = 'petit-helper:collected:v1';
let set: Set<string> = load();
const listeners = new Set<() => void>();
/** Gọi khi người dùng tự bấm Đã có / bỏ (không gọi khi dữ liệu đến từ máy chủ đồng bộ). */
const localChange = new Set<() => void>();

function load(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...set])); } catch { /* bộ nhớ đầy / chế độ ẩn danh */ }
  listeners.forEach((l) => l());
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) { set = load(); listeners.forEach((l) => l()); }
});

export const keyOf = (section: string, name: string) => `${section}:${name}`;

export function toggleCollected(section: string, name: string) {
  const k = keyOf(section, name);
  set = new Set(set);
  if (set.has(k)) set.delete(k); else set.add(k);
  save();
  localChange.forEach((l) => l());
}

export function getCollected(): string[] {
  return [...set];
}

/** Thay cả danh sách (dữ liệu tải từ máy chủ đồng bộ). */
export function replaceCollected(items: string[]) {
  set = new Set(items);
  save();
}

/** Đổi khoá "Đã có" của món wiki đã đổi tên: { 'noi-that:Tên cũ': 'noi-that:Tên mới' }. Có đổi thì lưu + báo đồng bộ. */
export function renameCollected(map: Map<string, string>) {
  if (![...set].some((k) => map.has(k))) return;
  set = new Set([...set].map((k) => map.get(k) ?? k));
  save();
  localChange.forEach((l) => l());
}

export function onLocalChange(l: () => void): () => void {
  localChange.add(l);
  return () => localChange.delete(l);
}

export function useCollected(): Set<string> {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => set,
  );
}
