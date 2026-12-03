import { useSyncExternalStore } from 'react';
import { getCollected, replaceCollected, onLocalChange } from './collected';

/**
 * Đồng bộ "Đã có" giữa các máy bằng MÃ ĐỒNG BỘ (không tài khoản, không thông tin cá nhân).
 * Máy chủ: may-chu-dong-bo/ (Cloudflare Worker + D1). Địa chỉ máy chủ điền vào SYNC_URL sau khi cài.
 *
 * Cách gộp: máy chủ giữ bản mới nhất + giờ ghi (updatedAt).
 * - Mở web / quay lại tab: tải bản trên máy chủ; máy này không sửa gì từ lần đồng bộ trước → lấy bản máy chủ.
 * - Cả hai bên cùng sửa (vd đổi máy khi đang mất mạng) → gộp hai danh sách (giữ món có ở một trong hai bên) rồi ghi lại.
 * - Bấm Đã có / bỏ → ~1,5 giây sau gửi cả danh sách lên.
 */
// Chạy thử với máy chủ trên máy: tạo file .env.development.local có dòng VITE_SYNC_URL=http://127.0.0.1:8787
export const SYNC_URL: string = import.meta.env.VITE_SYNC_URL || 'https://petit-helper-dong-bo.khuongnguyen2908.workers.dev';
export const syncReady = !SYNC_URL.includes('DIEN_SAU_KHI_CAI');

const KEY = 'petit-helper:dong-bo:v1';
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';

interface Saved { code: string | null; serverAt: number; dirty: boolean }
export interface SyncState {
  code: string | null;
  status: 'off' | 'idle' | 'saving' | 'ok' | 'error';
  message?: string;
  at?: number;
}

let saved: Saved = load();
let state: SyncState = { code: saved.code, status: saved.code ? 'idle' : 'off' };
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setTimeout> | undefined;
let version = 0; // tăng mỗi lần người dùng sửa — để biết có sửa trong lúc đang gửi không
let busy: Promise<void> = Promise.resolve();

function load(): Saved {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v && typeof v === 'object') return { code: v.code ?? null, serverAt: Number(v.serverAt) || 0, dirty: !!v.dirty };
  } catch { /* bỏ qua */ }
  return { code: null, serverAt: 0, dirty: false };
}
function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* bỏ qua */ }
}
function set(s: Partial<SyncState>) {
  state = { ...state, ...s, code: saved.code };
  listeners.forEach((l) => l());
}

/** "abcd efgh-2345" → "ABCDEFGH2345" nếu hợp lệ. */
export function normalizeCode(s: string): string | null {
  const c = s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length !== 12 || [...c].some((ch) => !ALPHABET.includes(ch))) return null;
  return c;
}
export const formatCode = (c: string) => c.replace(/(.{4})(?=.)/g, '$1-');

interface Remote { code: string; items: string[]; updatedAt: number }

async function api(method: string, path: string, items?: string[]): Promise<Remote | null> {
  const res = await fetch(SYNC_URL + path, {
    method,
    headers: items ? { 'Content-Type': 'application/json' } : undefined,
    body: items ? JSON.stringify({ items }) : undefined,
    cache: 'no-store',
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Máy chủ báo lỗi ${res.status}`);
  return (await res.json()) as Remote;
}

const errText = (e: unknown) =>
  e instanceof TypeError ? 'Không kết nối được máy chủ đồng bộ (mất mạng?). Dữ liệu vẫn lưu trên máy này, có mạng sẽ gửi lại.' : String((e as Error)?.message ?? e);

/** Chạy lần lượt, không chồng lên nhau. */
function queue(job: () => Promise<void>): Promise<void> {
  busy = busy.then(job, job);
  return busy;
}

function push(): Promise<void> {
  return queue(async () => {
    if (!saved.code || !saved.dirty) return;
    const v = version;
    set({ status: 'saving' });
    try {
      const r = await api('PUT', `/v1/ma/${saved.code}`, getCollected());
      if (!r) { set({ status: 'error', message: 'Mã này không còn trên máy chủ.' }); return; }
      saved = { ...saved, serverAt: r.updatedAt, dirty: version !== v ? true : false };
      persist();
      set({ status: 'ok', at: r.updatedAt, message: undefined });
      if (saved.dirty) schedulePush();
    } catch (e) {
      set({ status: 'error', message: errText(e) });
    }
  });
}

function schedulePush() {
  clearTimeout(timer);
  timer = setTimeout(push, 1500);
}

export function pull(): Promise<void> {
  return queue(async () => {
    if (!saved.code) return;
    try {
      const r = await api('GET', `/v1/ma/${saved.code}`);
      if (!r) { set({ status: 'error', message: 'Mã này không còn trên máy chủ.' }); return; }
      if (r.updatedAt > saved.serverAt) {
        if (saved.dirty) {
          replaceCollected([...new Set([...getCollected(), ...r.items])]);
        } else {
          replaceCollected(r.items);
        }
        saved = { ...saved, serverAt: r.updatedAt };
        persist();
      }
      set({ status: 'ok', at: saved.serverAt, message: undefined });
    } catch (e) {
      set({ status: 'error', message: errText(e) });
    }
  }).then(() => (saved.dirty ? push() : undefined));
}

/** Tạo mã mới từ danh sách trên máy này. */
export async function createCode(): Promise<void> {
  set({ status: 'saving', message: undefined });
  try {
    const r = await api('POST', '/v1/ma', getCollected());
    if (!r) throw new Error('Không tạo được mã.');
    saved = { code: r.code, serverAt: r.updatedAt, dirty: false };
    persist();
    set({ status: 'ok', at: r.updatedAt });
  } catch (e) {
    set({ status: 'error', message: errText(e) });
  }
}

/** Dùng mã đã có (từ máy khác): gộp danh sách máy này với danh sách trên máy chủ. */
export async function linkCode(input: string): Promise<boolean> {
  const code = normalizeCode(input);
  if (!code) { set({ status: state.code ? state.status : 'off', message: 'Mã gồm 12 ký tự (chữ và số), ví dụ ABCD-EFGH-2345.' }); return false; }
  set({ status: 'saving', message: undefined });
  try {
    const r = await api('GET', `/v1/ma/${code}`);
    if (!r) { set({ status: 'off', message: 'Không tìm thấy mã này. Kiểm tra lại từng ký tự.' }); return false; }
    const merged = [...new Set([...r.items, ...getCollected()])];
    replaceCollected(merged);
    saved = { code, serverAt: r.updatedAt, dirty: merged.length !== r.items.length };
    persist();
    set({ status: 'ok', at: r.updatedAt });
    if (saved.dirty) await push();
    return true;
  } catch (e) {
    set({ status: 'off', message: errText(e) });
    return false;
  }
}

/** Ngừng đồng bộ trên máy này (danh sách trên máy vẫn giữ). */
export function unlink() {
  clearTimeout(timer);
  saved = { code: null, serverAt: 0, dirty: false };
  persist();
  set({ status: 'off', message: undefined, at: undefined });
}

let started = false;
/** Gọi một lần khi mở web. */
export function startSync() {
  if (started || !syncReady) return;
  started = true;
  onLocalChange(() => {
    if (!saved.code) return;
    version++;
    saved = { ...saved, dirty: true };
    persist();
    schedulePush();
  });
  let lastPull = 0;
  const maybePull = () => {
    if (document.visibilityState !== 'visible' || !saved.code || Date.now() - lastPull < 20000) return;
    lastPull = Date.now();
    void pull();
  };
  document.addEventListener('visibilitychange', maybePull);
  window.addEventListener('online', () => { if (saved.dirty) void push(); else maybePull(); });
  // Tab khác đổi mã / ngừng đồng bộ
  window.addEventListener('storage', (e) => {
    if (e.key === KEY) { saved = load(); set({ status: saved.code ? 'idle' : 'off' }); }
  });
  maybePull();
}

export function useSync(): SyncState {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => listeners.delete(l); },
    () => state,
  );
}
