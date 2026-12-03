/**
 * Nội dung mục Hỏi đáp (#/hoi-dap) — viết tay, script lấy dữ liệu wiki không đụng tới file này.
 *
 * Mỗi câu: q = câu hỏi, a = câu trả lời (viết lại bằng lời mình, không chép nguyên văn),
 * nguon = link video / bài viết (không bắt buộc), tenNguon = chữ hiện thay cho link (không bắt buộc).
 * Cách viết chữ trong câu trả lời giống mục Mẹo (xem đầu file src/noi-dung/meo.ts):
 * xuống dòng = đoạn mới, **chữ đậm**, [[Tên món]] để liên kết tới món trên web.
 * Thêm được: table (bảng, giống mục Mẹo), after (chữ dưới bảng), anh (ảnh: file đặt ở public/anh/, alt = mô tả ảnh, ghiChu = chữ dưới ảnh).
 */

import type { RichImageData, RichTableData } from '../components/RichText';

export interface FaqItem {
  q: string; a: string; nguon?: string; tenNguon?: string;
  table?: RichTableData; after?: string; anh?: RichImageData;
}
export interface FaqGroup { title: string; items: FaqItem[] }

export const FAQ_GROUPS: FaqGroup[] = [
  {
    title: 'Bắt đầu chơi',
    items: [
      {
        q: 'Máy nào chơi được Petit Planet?',
        a: 'Theo wiki: **Android** 9 trở lên, RAM 6 GB, cần khoảng 12 GB trống. **iPhone** XS / iOS 15 trở lên, cần khoảng 10 GB. **PC** Windows, RAM 8 GB, cần khoảng 18 GB.\nChi tiết: [[Petit Planet|Hướng dẫn → Giới thiệu game]].',
      },
      {
        q: 'Tiền và vé quay của Petit Planet giống gì bên Genshin, Star Rail, ZZZ?',
        a: 'Ai đã chơi Genshin Impact, Honkai: Star Rail hay Zenless Zone Zero có thể so nhanh theo bảng dưới. Ví dụ [[Lucasprout]] giống Primogem, [[Curio Sea Whistle]] giống Intertwined Fate.',
        table: {
          head: ['Loại', 'Petit Planet', 'Genshin Impact', 'Honkai: Star Rail', 'Zenless Zone Zero'],
          rows: [
            ['Tiền quay gacha', '[[Lucasprout]]', 'Primogem', 'Stellar Jade', 'Polychrome'],
            ['Vé quay thường', '[[Sea Whistle]]', 'Acquaint Fate', 'Star Rail Pass', 'Master Tape'],
            ['Vé quay giới hạn', '[[Curio Sea Whistle]]', 'Intertwined Fate', 'Star Rail Special Pass', 'Encrypted Master Tape'],
            ['Tiền nạp', '[[Starberry]]', 'Genesis Crystals', 'Oneiric Shard', 'Monochrome Film'],
            ['Thẻ tháng', 'Planet Nurturing Pass', 'Blessing of the Welkin Moon', 'Express Supply Pass', 'Inter-Knot Membership'],
            ['Battle pass', 'Travel Pass', 'Gnostic Hymn', 'Nameless Honor', 'New Eridu City Fund'],
          ],
        },
        after: '[[Lucasprout]] còn dùng để nâng cây [[Luca Arbor]].\nThẻ tháng và Battle pass lấy theo ảnh, chưa đối chiếu với wiki.',
        anh: {
          file: 'tien-te-hoyoverse.webp',
          alt: 'Bảng so sánh tiền gacha, vé quay thường, vé quay giới hạn, tiền nạp, thẻ tháng và battle pass của Petit Planet, Genshin Impact, Honkai: Star Rail và Zenless Zone Zero',
          ghiChu: 'Ảnh: EnjoyGM. Bấm vào ảnh để xem cỡ lớn.',
        },
      },
    ],
  },
  {
    title: 'Dùng Petit Helper',
    items: [
      {
        q: 'Tìm đồ thế nào?',
        a: 'Tên đồ trên web giữ tiếng Anh như trong game. Gõ vào ô tìm kiếm trên cùng, ví dụ "Kabuto" hay "Rug".',
      },
      {
        q: 'Làm sao đánh dấu món đã có?',
        a: 'Mỗi món có nút **Chưa có / Đã có**. Bấm để đánh dấu, rồi chọn **Chưa có** ở đầu danh sách để chỉ xem món còn thiếu.\nĐánh dấu chỉ lưu trên máy và trình duyệt đang dùng.',
      },
      {
        q: 'Xem sinh nhật và món hàng xóm thích ở đâu?',
        a: 'Trang chủ hiện các sinh nhật hàng xóm sắp tới. Trang của từng người trong [[#/hang-xom|mục Hàng xóm]] ghi món họ **Rất thích**, **Thích** và **Không thích**.',
      },
    ],
  },
];
