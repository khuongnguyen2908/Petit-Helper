/**
 * Nội dung mục Mẹo (#/meo) — viết tay, script lấy dữ liệu wiki không đụng tới file này.
 *
 * Cách viết chữ:
 * - Xuống dòng = đoạn mới.
 * - **chữ đậm**
 * - [[Tên món]] → liên kết tới món đó trên web (tên tiếng Anh như trong game). Web chưa có món đó thì hiện chữ thường.
 * - [[Tên món|chữ hiện ra]] → liên kết nhưng hiện chữ khác.
 * - [[#/sinh-vat|mục Sinh vật]] → liên kết tới một mục của web.
 * Mẹo có thể kèm bảng: `table` (hàng đầu `head`, các hàng `rows`; ô viết được [[Tên]] và **đậm**) và `after` (chữ dưới bảng).
 */

export interface Tip { title: string; text: string; table?: { head: string[]; rows: string[][] }; after?: string }
export interface TipGroup { title: string; blurb?: string; tips: Tip[] }

export const TIP_GROUPS: TipGroup[] = [
  {
    title: 'Mẹo khởi đầu',
    blurb: 'Những việc nên làm trong mấy ngày đầu.',
    tips: [
      {
        title: 'Làm Memo Task trước tiên',
        text: 'Các nhiệm vụ Memo Task dẫn bạn qua những tính năng chính. Nhiều thứ chỉ mở khi làm xong, ví dụ Starsea Voyage.',
      },
      {
        title: 'Chế DIY Bench thật sớm',
        text: 'Bàn [[DIY Bench]] chỉ cần 5 [[Broken Wood]]. Đây là nơi chế tạo nội thất, có hàng trăm công thức.\nXem đủ công thức ở [[Crafting|Hướng dẫn → Chế tạo]].',
      },
      {
        title: 'Nhặt gỗ vụn, đá, cỏ dại mọi lúc',
        text: 'Rất nhiều món nội thất đầu game chỉ cần [[Broken Wood]], [[Stone]] và [[Wildgrass]]. Gặp là nhặt, để dành chế đồ.',
      },
      {
        title: 'Nâng cây Luca Arbor',
        text: 'Mỗi cấp của [[Luca Arbor]] mở thêm phần mới cho hành tinh: bãi biển, trồng trọt, thêm ô đất, ụ đất để đào, thời tiết, vùng núi… Nâng cây cần [[Luca]] và [[Lucasprout]].\n(Số liệu theo wiki, ghi từ bản thử nghiệm cuối, có thể đổi ở bản chính thức.)',
      },
      {
        title: 'Mua Star Anchor mỗi ngày',
        text: 'Muốn đáp xuống đảo nhỏ (Islet) khi đi Starsea Voyage thì cần [[Star Anchor]]. Loomix Mart bán 3 cái mỗi ngày, nhớ ghé mua.',
      },
    ],
  },
  {
    title: 'Mẹo nên biết',
    blurb: 'Chơi một thời gian rồi vẫn nên nhớ.',
    tips: [
      {
        title: 'Cửa hàng làm mới hằng ngày hoặc hằng tuần',
        text: 'Hầu hết món trong cửa hàng được bày lại mỗi ngày hoặc mỗi tuần. Ghé thường xuyên để không lỡ món mình cần.\nDanh sách cửa hàng: [[Shop|Hướng dẫn → Cửa hàng]].',
      },
      {
        title: 'Xem giờ và thời tiết trước khi đi bắt',
        text: 'Mỗi loài cá, côn trùng chỉ xuất hiện ở nơi, giờ và thời tiết nhất định. Vào [[#/sinh-vat|mục Sinh vật]], lọc theo **Thời gian**, **Thời tiết**, **Nơi sống** để biết lúc này bắt được con nào.',
      },
      {
        title: 'Đem sinh vật vào Omni-Gallery',
        text: 'Sinh vật bắt được có thể nói chuyện với [[Mors]] để đem trưng bày ở [[Omni-Gallery]]. Khách ghé chơi cũng xem được. Trong đó còn có cửa hàng Giftarium đổi [[Omni-Voucher]] lấy đồ.',
      },
      {
        title: 'Loomix Footprints cho thưởng Loomi',
        text: 'Câu cá, bắt côn trùng, nhặt đồ bãi biển, chặt gỗ, đào đất… đều được tính vào [[Loomix Footprints]] và cho thưởng Loomi theo từng mốc. Bắt được vài loài hiếm lần đầu cũng có thưởng riêng.',
      },
      {
        title: 'Chọn bạn đồng hành khi đi Starsea Voyage',
        text: 'Nói chuyện với [[Elsasani]] ở Station để đi [[Starsea Voyage]]. Được dẫn theo tối đa 2 hàng xóm, mỗi người giỏi một kiểu việc khác nhau, nên chọn theo việc mình định làm.',
      },
      {
        title: 'Đảo có hàng xóm chỉ gặp một lần',
        text: 'Khi đi Starsea Voyage có thể gặp đảo có hàng xóm đang ở. Rời đảo là đảo đó biến mất, không quay lại được, nên chào hỏi xong rồi hãy đi.',
      },
      {
        title: 'Hết thể lực thì ăn',
        text: 'Làm việc trên hành tinh tốn thể lực, ăn món ăn để hồi lại. Vào [[#/mon-an|mục Món ăn]], chọn sắp xếp **Thể lực nhiều nhất** để biết món nào hồi nhiều.',
      },
    ],
  },
  {
    title: 'Hướng dẫn cho người mới',
    blurb: 'Bắt đầu chơi và cách dùng Petit Helper.',
    tips: [
      {
        title: 'Máy cấu hình tối thiểu',
        text: 'Theo wiki: **Android** 9 trở lên, RAM 6 GB, cần khoảng 12 GB trống. **iPhone** XS / iOS 15 trở lên, cần khoảng 10 GB. **PC** Windows, RAM 8 GB, cần khoảng 18 GB.\nChi tiết: [[Petit Planet|Hướng dẫn → Giới thiệu game]].',
      },
      {
        title: 'Tìm đồ bằng tên tiếng Anh',
        text: 'Tên đồ trên web giữ tiếng Anh như trong game. Gõ vào ô tìm kiếm trên cùng, ví dụ "Kabuto" hay "Rug".',
      },
      {
        title: 'Đánh dấu món đã có',
        text: 'Mỗi món có nút **Chưa có / Đã có**. Bấm để đánh dấu, rồi chọn **Chưa có** ở đầu danh sách để chỉ xem món còn thiếu.\nĐánh dấu chỉ lưu trên máy và trình duyệt đang dùng.',
      },
      {
        title: 'Xem sinh nhật và món hàng xóm thích',
        text: 'Trang chủ hiện các sinh nhật hàng xóm sắp tới. Trang của từng người trong [[#/hang-xom|mục Hàng xóm]] ghi món họ **Rất thích**, **Thích** và **Không thích**.',
      },
      {
        title: 'Tiền và vé quay so với game HoYoverse khác',
        text: 'Ai đã chơi Genshin Impact, Honkai: Star Rail hay Zenless Zone Zero có thể so nhanh theo bảng dưới. Ví dụ [[Lucasprout]] giống Primogem, [[Curio Sea Whistle]] giống Intertwined Fate.',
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
        after: '[[Lucasprout]] còn dùng để nâng cây [[Luca Arbor]].\nTheo bảng tổng hợp của EnjoyGM. Thẻ tháng và Battle pass lấy theo ảnh, chưa đối chiếu với wiki.',
      },
    ],
  },
];
