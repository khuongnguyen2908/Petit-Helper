/**
 * Nội dung mục Hỏi đáp (#/hoi-dap) — viết tay, script lấy dữ liệu wiki không đụng tới file này.
 *
 * Mỗi câu: q = câu hỏi, a = câu trả lời (viết lại bằng lời mình, không chép nguyên văn),
 * nguon = link video / bài viết (không bắt buộc), tenNguon = chữ hiện thay cho link (không bắt buộc).
 * Cách viết chữ trong câu trả lời giống mục Mẹo (xem đầu file src/noi-dung/meo.ts):
 * xuống dòng = đoạn mới, **chữ đậm**, [[Tên món]] để liên kết tới món trên web.
 */

export interface FaqItem { q: string; a: string; nguon?: string; tenNguon?: string }
export interface FaqGroup { title: string; items: FaqItem[] }

export const FAQ_GROUPS: FaqGroup[] = [
  // Ví dụ:
  // {
  //   title: 'Bắt đầu',
  //   items: [
  //     { q: 'Câu hỏi?', a: 'Câu trả lời.', nguon: 'https://www.youtube.com/watch?v=...' },
  //   ],
  // },
];
