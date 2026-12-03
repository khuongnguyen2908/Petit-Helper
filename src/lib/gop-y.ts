import { SYNC_URL } from './dong-bo';
import { href, withQuery } from './router';

/**
 * Góp ý công khai (trang #/gop-y). Lưu trên máy chủ đồng bộ (may-chu-dong-bo/src/gop-y.js), ai cũng đọc được.
 * Người làm web nhập mật khẩu quản lý để ẩn / trả lời; mật khẩu chỉ nhớ trên trình duyệt của họ.
 */
export interface FeedbackItem {
  id: number;
  name: string;
  kind: Kind;
  body: string;
  about: string | null;   // "noi-that/Floradise Arch"
  createdAt: number;
  reply: string | null;
  replyAt: number | null;
  hidden?: boolean;
}
export type Kind = 'gop-y' | 'loi' | 'du-lieu' | 'khac';
export const KINDS: { id: Kind; label: string }[] = [
  { id: 'gop-y', label: 'Góp ý' },
  { id: 'loi', label: 'Báo lỗi' },
  { id: 'du-lieu', label: 'Dữ liệu sai' },
  { id: 'khac', label: 'Khác' },
];
export const kindLabel = (k: string) => KINDS.find((x) => x.id === k)?.label ?? k;
export const MAX_NAME = 30;
export const MAX_TEXT = 2000;

/** Link nút "Báo dữ liệu sai" ở bảng chi tiết món. */
export const reportHref = (sectionId: string, name: string) =>
  withQuery(href('gop-y'), new URLSearchParams({ loai: 'du-lieu', mon: `${sectionId}/${name}` }));

const ADMIN_KEY = 'petit-helper:quan-ly';
export function getAdminKey(): string | null {
  try { return localStorage.getItem(ADMIN_KEY); } catch { return null; }
}
export function setAdminKey(k: string | null) {
  try { if (k) localStorage.setItem(ADMIN_KEY, k); else localStorage.removeItem(ADMIN_KEY); } catch { /* bỏ qua */ }
}
const NAME_KEY = 'petit-helper:gop-y-ten';
export function getSavedName(): string {
  try { return localStorage.getItem(NAME_KEY) ?? ''; } catch { return ''; }
}
export function saveName(n: string) {
  try { localStorage.setItem(NAME_KEY, n); } catch { /* bỏ qua */ }
}

const ERRORS: Record<string, string> = {
  bad_name: `Bạn chưa điền tên (tối đa ${MAX_NAME} chữ).`,
  bad_text: `Nội dung trống hoặc dài quá ${MAX_TEXT} chữ.`,
  bad_kind: 'Chọn loại góp ý.',
  rate_hour: 'Bạn đã gửi 5 góp ý trong một giờ. Thử lại sau nhé.',
  rate_day: 'Hôm nay web đã nhận quá nhiều góp ý. Thử lại ngày mai nhé.',
  unauthorized: 'Sai mật khẩu quản lý.',
  not_found: 'Góp ý này không còn.',
};
export class FeedbackError extends Error {}

/** Gọi máy chủ (Góp ý, Code game ghi tay). errors: chữ báo lỗi riêng, đè lên ERRORS. */
export async function call<T>(method: string, path: string, body?: unknown, admin?: string | null, errors?: Record<string, string>): Promise<T> {
  let r: Response;
  try {
    r = await fetch(SYNC_URL + path, {
      method,
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(admin ? { Authorization: `Bearer ${admin}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new FeedbackError('Không kết nối được máy chủ — kiểm tra mạng rồi thử lại.');
  }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new FeedbackError(errors?.[j?.error] ?? ERRORS[j?.error] ?? `Máy chủ báo lỗi (${r.status}). Thử lại sau.`);
  return j as T;
}

export const listFeedback = (before: number | null, admin: string | null) =>
  call<{ items: FeedbackItem[]; more: boolean }>('GET', `/v1/gop-y${before ? `?truoc=${before}` : ''}`, undefined, admin);

export const sendFeedback = (data: { name: string; kind: Kind; body: string; about: string | null; web: string }) =>
  call<{ item: FeedbackItem | null }>('POST', '/v1/gop-y', data);

export const checkAdmin = (key: string) => call<{ ok: true }>('POST', '/v1/gop-y/quan-ly', undefined, key);

export const updateFeedback = (id: number, patch: { hidden?: boolean; reply?: string | null }, admin: string) =>
  call<{ item: FeedbackItem }>('PATCH', `/v1/gop-y/${id}`, patch, admin);

/** "vừa xong", "5 phút trước", "3 giờ trước", "2 ngày trước", quá 7 ngày thì ghi ngày. */
export function timeAgo(ms: number, now = Date.now()): string {
  const s = Math.max(0, (now - ms) / 1000);
  if (s < 60) return 'vừa xong';
  if (s < 3600) return `${Math.floor(s / 60)} phút trước`;
  if (s < 86400) return `${Math.floor(s / 3600)} giờ trước`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} ngày trước`;
  return new Date(ms).toLocaleDateString('vi-VN');
}
