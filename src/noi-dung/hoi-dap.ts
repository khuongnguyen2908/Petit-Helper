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
        q: 'Mấy giờ vào chơi được?',
        a: 'Theo thông báo sự kiện, server mở lúc **17:00 ngày 04/12/2026** giờ Việt Nam (18:00 giờ UTC+8).\nĐồng hồ đếm ngược ở Trang chủ lấy theo wiki, đang ghi **08:00**. Có thể đó là giờ cho tải game trước. Giờ vào chơi xem theo thông báo trong game.',
      },
      {
        q: 'Máy nào chơi được Petit Planet?',
        a: 'Theo wiki: **Android** 9 trở lên, RAM 6 GB, cần khoảng 12 GB trống. **iPhone** XS / iOS 15 trở lên, cần khoảng 10 GB. **PC** Windows, RAM 8 GB, cần khoảng 18 GB.\nChi tiết: [[Petit Planet|Hướng dẫn → Giới thiệu game]].',
      },
      {
        q: 'Cài game xong nên chỉnh gì?',
        a: '**Máy chủ**: người chơi ở Việt Nam chọn **Asia** cho ping thấp. Chọn máy chủ khác vẫn chơi được nhưng ping cao hơn.\n**Ngôn ngữ**: vào Cài đặt chọn tiếng Việt. Lồng tiếng chọn riêng được (ví dụ tiếng Nhật), game tải gói tiếng đó về. Xoá gói tiếng không dùng cho nhẹ máy.\n**Dung lượng**: bản PC cài xong khoảng 15 GB, thêm gói lồng tiếng thì khoảng 14–18 GB.\n(Theo video.)',
        nguon: 'https://www.youtube.com/watch?v=sMqrmKDYEMI',
        tenNguon: 'HydraTV — Bạn đã sẵn sàng? Cài đặt & cấu hình (YouTube)',
      },
      {
        q: 'Quà đăng ký trước nhận ở đâu?',
        a: 'Vào game, mở **hộp thư** là nhận. Theo video, quà gồm một cây đèn cầm tay và một "bộ mầm sao nhỏ". Sự kiện kết bạn lập đội trước ngày ra mắt tặng thêm áo.\nTrước khi vào chơi, nên xem lại các trang sự kiện xem mình đã làm đủ chưa.\nQuà 10 [[Curio Sea Whistle]] dịp ra mắt cũng gửi vào hộp thư. Nhớ vào game trước 22:59 ngày 05/01/2027 (giờ Việt Nam).\n(Theo video, chưa rõ tên tiếng Anh của quà.)',
        nguon: 'https://www.youtube.com/watch?v=sMqrmKDYEMI',
        tenNguon: 'HydraTV — Bạn đã sẵn sàng? Cài đặt & cấu hình (YouTube)',
      },
      {
        q: 'Nên chọn thiên hà Hexia hay Taffeh?',
        a: 'Lúc bắt đầu, game cho chọn một trong hai thiên hà khởi đầu. Theo video, **chọn rồi không đổi được**. Nhưng hai bên chỉ khác nhiều trong mấy ngày đầu, nên cứ chọn theo cảnh mình thích.',
        table: {
          head: ['', 'Hexia', 'Taffeh'],
          rows: [
            ['Phong cảnh', 'Xanh mát, mùa xuân, đồi cỏ, sông suối', 'Khô nóng, mùa hè, sắc vàng'],
            ['Cây đặc trưng', '[[Hexian Flower Tree]] (đào)', '[[Dragon Blood Tree]]'],
            ['Cây ăn quả', '[[Plum]], [[Apple]]', '[[Mango]], [[Avocado]]'],
            ['Hoa', 'Mooncycle Rose, Lily, Daisy', 'Sunflower, Amaryllis, Canna, King Protea'],
            ['Hàng xóm thứ hai', '[[Isaki]] — thân với Isaki sẽ mở đấu bọ', '[[Msafiri]] — giỏi nhiều việc khi đi Starsea Voyage'],
          ],
        },
        after: 'Hoa theo wiki; cây ăn quả và hàng xóm theo video. Hàng xóm đầu tiên giống nhau ở cả hai thiên hà.\nVề sau khác biệt mờ dần: đi [[Starsea Voyage]] sang được vùng của thiên hà kia (wiki cũng ghi vậy), đào cây mang về trồng; cửa hàng của [[Glenn]] ở hành tinh bạn bè bán hạt giống của thiên hà họ; Luca Fruit [[Hexia Meadows]] / [[Taffeh Meadows]] đổi màu đồng cỏ; về sau còn có tính năng cải tạo hành tinh để đổi địa hình.\nHàng xóm của thiên hà kia vẫn gặp được khi đi Starsea Voyage, nhưng hên xui vì phải gặp ngẫu nhiên 2 lần. Muốn chắc có Isaki hay Msafiri thì chọn thiên hà của người đó.',
        nguon: 'https://www.youtube.com/watch?v=Ke7Z_sjczeo',
        tenNguon: 'HydraTV — Hexia hay Taffeh? Newbie chọn hành tinh nào (YouTube)',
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
        a: 'Mỗi món có nút **Chưa có / Đã có**. Bấm để đánh dấu, rồi chọn **Chưa có** ở đầu danh sách để chỉ xem món còn thiếu.\nMặc định chỉ lưu trên máy này. Muốn dùng chung giữa nhiều máy thì xem [[#/dong-bo|mục Đồng bộ]].',
      },
      {
        q: 'Xem sinh nhật và món hàng xóm thích ở đâu?',
        a: 'Trang chủ hiện các sinh nhật hàng xóm sắp tới. Trang của từng người trong [[#/hang-xom|mục Hàng xóm]] ghi món họ **Rất thích**, **Thích** và **Không thích**.',
      },
    ],
  },
];
