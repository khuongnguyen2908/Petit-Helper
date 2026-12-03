/**
 * Code game ghi tay — lưu trên máy chủ (may-chu-dong-bo/src/code-tay.js), người làm web thêm / sửa / xoá bằng mật khẩu quản lý.
 * Code lấy từ wiki nằm ở public/data/codes.json (scripts/lay-code.mjs); trang Code game gộp hai nguồn.
 */
import { call } from './gop-y';

export interface ManualCode {
  id: number;
  code: string;
  /** "Lucasprout*60; Mora*10000" */
  rewards: string | null;
  /** '' = chưa rõ | A | G | NA | EU | SEA | CN | SAR */
  server: string;
  /** YYYY-MM-DD — hết hạn 23:59 giờ Việt Nam ngày đó */
  expires: string | null;
  source: string | null;
  notes: string | null;
  unverified: boolean;
  /** Quản lý bấm "Báo hết hạn" */
  expired: boolean;
  createdAt: number;
  updatedAt: number;
}
export type ManualInput = Pick<ManualCode, 'code' | 'rewards' | 'server' | 'expires' | 'source' | 'notes' | 'unverified'>;

export const SERVER_OPTIONS: [string, string][] = [
  ['', 'Chưa rõ'],
  ['G', 'Global (Mỹ, Châu Âu, Châu Á, TW/HK/Macao)'],
  ['A', 'Mọi máy chủ'],
  ['SEA', 'Châu Á'],
  ['NA', 'Mỹ'],
  ['EU', 'Châu Âu'],
  ['SAR', 'TW/HK/Macao'],
  ['CN', 'Trung Quốc'],
];
export const serverText = (s: string) => SERVER_OPTIONS.find(([k]) => k === s)?.[1] ?? s;

const ERRORS: Record<string, string> = {
  exists: 'Code này đã có trong danh sách ghi tay.',
  bad_code: 'Code chỉ gồm chữ, số, dấu - hoặc _ (3–40 ký tự).',
  too_long: 'Có ô ghi dài quá.',
  bad_server: 'Máy chủ không hợp lệ.',
  bad_date: 'Ngày hết hạn không hợp lệ.',
  not_found: 'Code này không còn.',
};

export const listManual = () => call<{ items: ManualCode[]; hidden: string[] }>('GET', '/v1/code', undefined, null, ERRORS);
export const addManual = (data: ManualInput, admin: string) => call<{ item: ManualCode }>('POST', '/v1/code', data, admin, ERRORS);
export const updateManual = (id: number, patch: Partial<ManualInput> & { expired?: boolean }, admin: string) =>
  call<{ item: ManualCode }>('PATCH', `/v1/code/${id}`, patch, admin, ERRORS);
export const deleteManual = (id: number, admin: string) => call<{ ok: true }>('DELETE', `/v1/code/${id}`, undefined, admin, ERRORS);
export const setWikiHidden = (code: string, hidden: boolean, admin: string) =>
  call<{ ok: true }>(hidden ? 'PUT' : 'DELETE', `/v1/code/an/${encodeURIComponent(code)}`, undefined, admin, ERRORS);

/** "Lucasprout*60; Mora*10000" → [["Lucasprout", 60], ["Mora", 10000]] */
export function parseRewards(s: string | null): [string, number][] {
  if (!s) return [];
  return s.split(/[;\n]/).map((x) => x.trim()).filter(Boolean).map((r) => {
    const q = r.match(/^(.*?)\s*[*×x]\s*([\d.,]+)\s*$/);
    return q ? [q[1].trim(), Number(q[2].replace(/[.,]/g, ''))] as [string, number] : [r, 1] as [string, number];
  });
}

/** Ngày hết hạn (YYYY-MM-DD) → lúc hết hạn: 23:59:59 giờ Việt Nam (UTC+7) ngày đó. */
export function manualExpiresAt(d: string | null): string | null {
  const m = d?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 23 - 7, 59, 59)).toISOString();
}
