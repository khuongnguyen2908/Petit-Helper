import { useSyncExternalStore } from 'react';

/** Đồ "Đã có" — lưu trong trình duyệt (localStorage), không gửi đi đâu. */
const KEY = 'petit-helper:collected:v1';
let set: Set<string> = load();
const listeners = new Set<() => void>();

function load(): Set<string> {
  try {
    const raw = localStorage.getItem(KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function emit() {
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
  emit();
}

export function useCollected(): Set<string> {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => set,
  );
}
