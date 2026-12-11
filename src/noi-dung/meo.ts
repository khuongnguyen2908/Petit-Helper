/**
 * Nội dung mục Mẹo (#/meo) — viết tay, script lấy dữ liệu wiki không đụng tới file này.
 *
 * Cách viết chữ:
 * - Xuống dòng = đoạn mới.
 * - **chữ đậm**
 * - [[Tên món]] → liên kết tới món đó trên web (tên tiếng Anh như trong game). Web chưa có món đó thì hiện chữ thường.
 * - [[Tên món|chữ hiện ra]] → liên kết nhưng hiện chữ khác.
 * - [[#/sinh-vat|mục Sinh vật]] → liên kết tới một mục của web.
 * Nhóm lấy từ video / bài viết: thêm `nguon` (link) và `tenNguon` (chữ hiện ra) → hiện dòng "Nguồn: …" dưới tên nhóm.
 * Mẹo có thể kèm bảng: `table` (hàng đầu `head`, các hàng `rows`; ô viết được [[Tên]] và **đậm**) và `after` (chữ dưới bảng).
 * Mẹo hoa có thể kèm hình vẽ bằng icon wiki (src/components/HoaLai.tsx): `nhomHoa` (hoa theo thiên hà),
 * `loaiHoa` (hạt + công thức lai), `luoi` (ô 3×3 trước / sau), `mau` (hệ màu nhuộm). Tên hoa viết đúng tên wiki thì mới có icon.
 * `xepO` (Layouts): các kiểu xếp ô — ô 'A' / 'B', tên món (icon) hoặc null (ô trống); `ra` = món tạo ra. Dùng cho hoa lẫn rau quả.
 */

import type { RichTableData } from '../components/RichText';
import type { ColorFamilyData, FlowerGridData, FlowerGroupData, FlowerSpeciesData, LayoutData } from '../components/HoaLai';

export interface Tip {
  title: string; text: string; table?: RichTableData; after?: string;
  nhomHoa?: FlowerGroupData[]; loaiHoa?: FlowerSpeciesData[]; luoi?: FlowerGridData; mau?: ColorFamilyData[]; xepO?: LayoutData;
}
export interface TipGroup { title: string; blurb?: string; nguon?: string; tenNguon?: string; tips: Tip[] }

/** 3 kiểu xếp hoa để lai (theo người chơi) — dùng ở mẹo hoa và đầu trang Lai hoa. */
export const XEP_HOA: LayoutData = {
  hinh: [
    { ten: '1. Cơ bản (nên dùng)', ghiChu: 'Dễ tưới, hoa mọc rõ, ra hoa mới nhanh.', o: ['A', 'B', 'A', 'B', 'A', 'B', 'A', 'B', 'A'] },
    { ten: '2. Bỏ trống ô giữa cạnh', ghiChu: 'Dễ ra biến thể.', o: ['A', null, 'A', null, 'B', null, 'A', null, 'A'] },
    { ten: '3. Bỏ trống 4 góc', ghiChu: 'Dễ ra màu mới.', o: [null, 'A', null, 'A', 'B', 'A', null, 'A', null] },
  ],
  chuThich: 'A, B = hai bông trong công thức.',
  viDu: [['A', 'Pink Mooncycle Rose'], ['B', 'Blue Mooncycle Rose']],
};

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
    title: 'Mẹo ngày ra mắt',
    blurb: 'Tóm tắt từ video của HydraTV làm trước ngày ra mắt. Phần trùng với mẹo đã có thì bỏ qua.',
    nguon: 'https://www.youtube.com/watch?v=sMqrmKDYEMI',
    tenNguon: 'HydraTV — Bạn đã sẵn sàng? Cài đặt, banner mới, 6 mẹo cho người chơi không nạp (YouTube)',
    tips: [
      {
        title: 'Trồng 10–15 cây mỗi loại',
        text: 'Mỗi loại cây nên trồng khoảng **10–15 cây**. Trồng nhiều hơn thì tốt, đừng ít hơn. Vừa đủ gỗ dùng, vừa dễ gom công thức chế đồ mà từng loại cây rơi ra khi chặt.\nCây to gặp trên đảo khi đi [[Starsea Voyage]] đều đào mang về trồng được.\nNhớ để cây cách nhau 1–2 ô (xem mẹo "Trồng cây sát nhau").\n(Theo video.)',
      },
      {
        title: 'Không nạp thì nhắm món lẻ ở banner nội thất',
        text: 'Banner nội thất giới hạn có món phải ghép với nhiều món khác mới đẹp, có món đứng một mình đã đẹp: cầu, hàng rào, lối hoa, cổng, gối… Ít [[Lucasprout]] thì nên nhắm món lẻ dễ dùng. Muốn đủ cả bộ thì tốn nhiều lượt quay hơn.\nXem món trong từng banner ở [[#/banner|mục Banner]].\n(Theo video.)',
      },
      {
        title: 'Nhận vé quay miễn phí',
        text: 'Ra mắt xong, đăng nhập game là được tặng **10** [[Curio Sea Whistle]] để quay 10 lượt banner giới hạn ([[#/banner|Starsea Call]]). Quà gửi vào **hộp thư** trong game, phải mở khoá tính năng hộp thư trước mới nhận được. Hạn: vào game trước **22:59 ngày 05/01/2027** (giờ Việt Nam).\nLên **cấp 30** thì nhận [[Sea Whistle]] để quay banner mùa (Seasonal Goods). Để dành đúng chỗ, đừng quay lung tung.\n(10 vé và hạn nhận theo thông báo sự kiện; phần cấp 30 theo video, chưa đối chiếu wiki.)',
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
    title: '24 sai lầm người mới nên tránh',
    blurb: 'Tóm tắt lại từ video của HydraTV, người làm video rút ra khi chơi bản thử nghiệm. Mục có ghi "theo video" là chưa đối chiếu được với wiki.',
    nguon: 'https://www.youtube.com/watch?v=vfPiYb18o0M',
    tenNguon: 'HydraTV — Đừng mắc 25 sai lầm này khi chơi Petit Planet (YouTube)',
    tips: [
      {
        title: 'Bỏ bê hàng xóm',
        text: 'Hàng xóm gần như là nhân vật chính của game. Nói chuyện, tặng quà, chơi cùng họ càng sớm thì càng sớm mở tính năng quan trọng và tăng thân thiết.\nNên bắt đầu với [[Yunguo]]: cô ấy lo Crop Garden và tưới cây trồng khắp hành tinh.',
      },
      {
        title: 'Tiêu sạch Footprint',
        text: 'Footprint kiếm dễ nhưng cũng tiêu rất nhanh ở Loomix Mart. Mỗi ngày nên giữ lại khoảng **500** để mua [[Star Anchor]] đi Starsea Voyage. Hết rồi thì kiếm lại khá lâu.',
      },
      {
        title: 'Không xem tới cuối Loomix Mart',
        text: 'Cuối danh sách Loomix Mart có bán công thức chế đồ, ví dụ các loại cầu để trang trí. Cửa hàng làm mới mỗi ngày, lỡ món mình muốn thì có khi chờ rất lâu mới gặp lại.',
      },
      {
        title: 'Không ghé hành tinh bạn bè',
        text: 'Cửa hàng ở hành tinh bạn bè bán cả đồ riêng của thiên hà khác (Hexia, Taffeh) mà hành tinh mình không có. Lượt mua có giới hạn, nên kết bạn sớm và ghé mỗi ngày.',
      },
      {
        title: 'Trang trí quá sớm',
        text: 'Mấy ngày đầu chưa mở đủ công cụ trang trí, đồ cũng còn ít, sửa đi sửa lại rất mất công. Lúc đầu nên lo thu thập vật liệu và làm quen tính năng. Mở đủ công cụ rồi trang trí cũng chưa muộn.',
      },
      {
        title: 'Đặt căn nhà đầu tiên bị chắn cửa',
        text: 'Khi được giao gói xây nhà đầu tiên, nên đặt nhà **lùi hẳn về phía sau** hoặc chỗ thật thoáng. Người làm video đặt nhà ở góc sân, hôm sau Mobai đặt một thùng lớn ngay trước cửa, trên sân chung, không dời được.\n(Theo video, chưa đối chiếu wiki.)',
      },
      {
        title: 'Bấm F liên tục để nhặt đồ',
        text: 'Trên máy tính, **giữ** phím F sẽ gom nhanh đồ dưới chân, nhanh hơn bấm từng lần. Bản chính thức giữ F còn hái được hoa.\n(Theo video.)',
      },
      {
        title: 'Để cây, hoa trong túi mà không trồng',
        text: 'Cây và hoa cần thời gian để lớn. Để trong túi là phí thời gian đó. Có gì trồng nấy, kể cả khi chưa cần, để lúc nhiệm vụ đòi thì đã có sẵn, không phải chờ thêm mấy ngày.',
      },
      {
        title: 'Trồng cây sát nhau',
        text: 'Trồng cây dính sát nhau cho đỡ tốn chỗ thì cây không lớn được. Mỗi cây nên cách nhau **1–2 ô**.',
      },
      {
        title: 'Thiếu tiền là bán sạch túi đồ',
        text: 'Tài nguyên kiếm lại nhanh, nhưng đúng món mình cần thì không. Ví dụ vừa bán hết thì hàng xóm đòi một con côn trùng, đi tìm cả tiếng không thấy. Mỗi thứ nên giữ lại vài cái.\nCần tiền thì đem quả và hoa nấu thành món ăn rồi bán.',
      },
      {
        title: 'Bỏ qua nhiệm vụ',
        text: 'Nhiều nhiệm vụ cần thời gian thật mới xong. Làm hết trong ngày thì hôm sau mở truyện và tính năng mới sớm hơn. Chơi thong thả cũng được, nhưng bỏ nhiệm vụ thì mở tính năng chậm.',
      },
      {
        title: 'Quên đơn giao đồ ăn mỗi ngày',
        text: 'Đơn giao hàng (video gọi là "đơn hàng sao"): nhận đơn, nấu món, đem giao trên hành tinh mình hoặc hành tinh người khác. Rất đơn giản mà được nhiều xu. Bỏ quên thì dễ thiếu xu rồi phải bán đồ.\n(Theo video, chưa rõ tên tiếng Anh.)',
      },
      {
        title: 'Thu hoạch hết cây kì dị và cây tươi tốt',
        text: 'Cây trồng có nhiều dạng. Dạng kì dị và dạng tươi tốt nên giữ lại một ít, vì chúng dùng để làm cây khổng lồ Dreamcrown (ví dụ [[Dreamcrown Carrot]]). Theo wiki, kỹ năng trồng trọt cấp 6 mới làm được Dreamcrown. Trước đó cứ thu hoạch, nhưng nhớ chừa lại.\nCách trồng ra từng dạng: xem [[#/meo?q=kỹ%20năng%20trồng%20trọt|nhóm Trồng rau quả]].\n(Lời khuyên giữ lại theo video.)',
      },
      {
        title: 'Bán quần áo trùng',
        text: 'Quần áo mở ra bị trùng thì đừng bán vội. Ở cửa hàng của [[Glenn]] có máy đổi quần áo thừa thành xu riêng, dùng mua trang phục cho hàng xóm.\n(Theo video, chưa rõ tên tiếng Anh của máy.)',
      },
      {
        title: 'Không ghé Bazaar vì ngại chơi chung',
        text: 'Bazaar là khu gặp người chơi khác. Không thích chơi chung vẫn nên ghé làm nhiệm vụ để lấy [[Bazaar Jelly]], rồi đổi biểu cảm và đồ trang trí ở Prize Kiosk.',
      },
      {
        title: 'Bỏ quên lai tạo hoa',
        text: 'Hoa màu mới giúp hoàn thành bộ sưu tập, có thưởng [[Lucasprout]]. Cách làm: trồng hoa **cùng loài khác màu** cạnh nhau, **cách 1 ô** để hoa mới có chỗ mọc, và tưới mỗi ngày. Mình, hàng xóm hay bạn bè tưới đều được.',
      },
      {
        title: 'Lười chặt cây',
        text: 'Rảnh thì đi một vòng chặt cây. Ngoài gỗ còn ra [[Tree Sap]] (bán được giá, cần cho chế đồ và nhiệm vụ) và cả công thức chế đồ.',
      },
      {
        title: 'Dùng Lucasprout ở banner thường',
        text: '[[Lucasprout]] nên để dành cho banner giới hạn (trang phục, nội thất giới hạn). Theo video, mỗi lượt quay tốn 80 Lucasprout. Các banner khác nên quay bằng [[Sea Whistle]] cho đỡ phí.',
      },
      {
        title: 'Để nguyên liệu nằm yên trong túi',
        text: 'Đem nguyên liệu đi nấu để mở công thức mới. Nấu nhiều thì lên cấp nấu ăn, làm được món hồi nhiều thể lực hơn, món thừa đem bán lấy xu. Công thức xem ở [[#/mon-an|mục Món ăn]].',
      },
      {
        title: 'Bỏ qua "góc phố"',
        text: 'Góc phố là mạng xã hội nhỏ trong game. Người chơi chia sẻ ý tưởng và bản vẽ: bản vẽ trang trí, bản vẽ xếp hoa để lai tạo, bản vẽ trồng cây cho nhanh. Lấy bản vẽ của người khác về dùng rất tiện.\n(Theo video, chưa rõ tên tiếng Anh.)',
      },
      {
        title: 'Bỏ qua "không gian sống"',
        text: 'Trong menu có mục không gian sống với các mẫu trang trí game gợi ý. Làm sớm thì lên cấp, mở thêm sinh vật và có thêm Footprint. Ví dụ chỉ cần 4 bụi cây cạnh hồ nước là có thêm một loài cá mới.\n(Theo video, chưa rõ tên tiếng Anh.)',
      },
      {
        title: 'Quên bộ sưu tập và quên tưới Luca Arbor',
        text: 'Bộ sưu tập là việc lâu dài nhất của game, hoàn thành được nhiều [[Lucasprout]]. Song song đó, luôn giữ đủ [[Luca]] để tưới [[Luca Arbor]]. Cây lên cấp càng sớm thì mở tính năng quan trọng càng sớm.',
      },
      {
        title: 'Vội rời đảo khi đi Starsea Voyage',
        text: 'Đi thong thả, mở hết rương trên đảo rồi hãy đi. Người làm video bỏ lỡ một rương xịn và không lấy lại được.\nTheo wiki, đảo thường vẫn quay lại được sau. Riêng đảo có hàng xóm thì rời là biến mất.',
      },
      {
        title: 'Câu cá theo đúng cách game dạy',
        text: 'Cá khó sẽ phải kéo co. Game dạy gặp dây đỏ thì buông tay, làm vậy đúng nhưng rất lâu. Gặp dây đỏ mà **bấm liên tục** thay vì buông thì kéo lên nhanh hơn nhiều.\n(Theo video.)',
      },
    ],
  },
  {
    title: 'Trồng, lai và nhuộm hoa',
    blurb: 'Tóm từ bộ ảnh mẹo người chơi chia sẻ, vẽ lại bằng icon wiki. 18 công thức lai và cấp mở vùng núi đã đối chiếu wiki; chỗ ghi "theo người chơi" là kinh nghiệm thử nghiệm, wiki chưa ghi.',
    tips: [
      {
        title: 'Mỗi thiên hà có hoa riêng',
        text: 'Hexia có 3 loại hoa: Mooncycle Rose, Lily, Daisy. Taffeh có Sunflower, King Protea, Amaryllis; wiki còn ghi thêm Canna (bộ ảnh mẹo chưa nói tới).\nHạt giống hoa của thiên hà mình bán ở Glenn\'s Goods. Hoa của thiên hà kia: sang hành tinh bạn bè mua hạt, hoặc mang về từ chuyến [[Starsea Voyage]].\nSau khi chọn thiên hà, hoa đặc trưng của hành tinh là một trong các loại đó, chọn ngẫu nhiên (theo người chơi).',
        nhomHoa: [
          { ten: 'Hexia', hoa: [['Pink Mooncycle Rose', 'Mooncycle Rose'], ['White Lily', 'Lily'], ['White Daisy', 'Daisy']] },
          { ten: 'Taffeh', hoa: [['Red Sunflower', 'Sunflower'], ['White King Protea', 'King Protea'], ['Red Amaryllis', 'Amaryllis'], ['Red Canna', 'Canna']] },
        ],
      },
      {
        title: 'Công thức lai hoa Hexia',
        text: 'Mỗi loại hoa có 6 màu: 3 màu mua hạt + 3 màu chỉ có khi lai. Hai bông **cùng màu** đứng cạnh nhau cũng lai được.\nMàu có nhãn **Vùng núi**: theo người chơi, phải mở vùng núi mới có. Vùng núi mở khi cây [[Luca Arbor]] lên cấp 13 (theo wiki).\nXem đủ mọi loài hoa (cả Canna và hoa đảo Islet) ở [[#/lai-hoa|trang Lai hoa]].',
        loaiHoa: [
          {
            loai: 'Mooncycle Rose',
            hat: ['Pink Mooncycle Rose', 'Blue Mooncycle Rose', 'Teal Mooncycle Rose'],
            nui: 'Teal Mooncycle Rose',
            cong: [
              ['Pink Mooncycle Rose', 'Blue Mooncycle Rose', 'Mauve Mooncycle Rose'],
              ['Teal Mooncycle Rose', 'Teal Mooncycle Rose', 'Cream Mooncycle Rose'],
              ['Mauve Mooncycle Rose', 'Mauve Mooncycle Rose', 'Black Velvet Mooncycle Rose'],
            ],
          },
          {
            loai: 'Lily',
            hat: ['White Lily', 'Yellow Lily', 'Teal Lily'],
            nui: 'Teal Lily',
            cong: [
              ['White Lily', 'Yellow Lily', 'Golden Yellow Lily'],
              ['Teal Lily', 'Teal Lily', 'Mauve Lily'],
              ['Mauve Lily', 'Mauve Lily', 'Black Velvet Lily'],
            ],
          },
          {
            loai: 'Daisy',
            hat: ['White Daisy', 'Yellow Daisy', 'Teal Daisy'],
            nui: 'Teal Daisy',
            cong: [
              ['White Daisy', 'Yellow Daisy', 'Pastel Pink Daisy'],
              ['Teal Daisy', 'Teal Daisy', 'Lime Daisy'],
              ['Pastel Pink Daisy', 'Lime Daisy', 'Violet Daisy'],
            ],
          },
        ],
      },
      {
        title: 'Công thức lai hoa Taffeh',
        text: 'Cũng 6 màu mỗi loại: 3 màu mua hạt + 3 màu lai. Màu có nhãn **Vùng núi** cần mở vùng núi (theo người chơi).\nCanna chưa có trong bộ ảnh mẹo; công thức lai của Canna và mọi loài khác xem ở [[#/lai-hoa|trang Lai hoa]].',
        loaiHoa: [
          {
            loai: 'Sunflower',
            hat: ['Red Sunflower', 'Yellow Sunflower', 'Green Sunflower'],
            nui: 'Green Sunflower',
            cong: [
              ['Red Sunflower', 'Yellow Sunflower', 'Tangerine Sunflower'],
              ['Green Sunflower', 'Green Sunflower', 'Cream Sunflower'],
              ['Tangerine Sunflower', 'Cream Sunflower', 'Pastel Pink Sunflower'],
            ],
          },
          {
            loai: 'King Protea',
            hat: ['White King Protea', 'Purple King Protea', 'Red King Protea'],
            nui: 'Red King Protea',
            cong: [
              ['White King Protea', 'Purple King Protea', 'Blush King Protea'],
              ['Red King Protea', 'Red King Protea', 'Russet King Protea'],
              ['Russet King Protea', 'Russet King Protea', 'Sunset King Protea'],
            ],
          },
          {
            loai: 'Amaryllis',
            hat: ['White Amaryllis', 'Red Amaryllis', 'Orange Amaryllis'],
            nui: 'Orange Amaryllis',
            cong: [
              ['White Amaryllis', 'Red Amaryllis', 'Blush Amaryllis'],
              ['Orange Amaryllis', 'Orange Amaryllis', 'Canary Amaryllis'],
              ['Canary Amaryllis', 'Canary Amaryllis', 'Lime Amaryllis'],
            ],
          },
        ],
      },
      {
        title: 'Cách lai: trồng xen kẽ, chừa ô trống',
        text: 'Trồng hai màu lai được với nhau sát cạnh nhau rồi tưới nước. Có lúc hoa màu mới mọc ra ở **ô trống** bên cạnh. Theo wiki, hoa không cần tưới vẫn lớn, nhưng muốn lai thì phải tưới; khách tưới giúp thì dễ ra màu mới hơn.',
        luoi: {
          truoc: ['Pink Mooncycle Rose', null, 'Blue Mooncycle Rose', null, 'Blue Mooncycle Rose', null, 'Blue Mooncycle Rose', null, 'Pink Mooncycle Rose'],
          sau: ['Pink Mooncycle Rose', 'Mauve Mooncycle Rose', 'Blue Mooncycle Rose', null, 'Blue Mooncycle Rose', null, 'Blue Mooncycle Rose', null, 'Pink Mooncycle Rose'],
          moi: 1,
          chuTruoc: 'Ngày 1: trồng cách ô',
          giua: 'Tưới nước',
          chuSau: 'Sau đó: ô trống có thể ra màu mới',
        },
        after: 'Theo người chơi:\n**Ô chéo cũng tính**: cả 8 ô xung quanh, kể cả ô chéo, đều tính là đứng cạnh nhau.\n**Phải chừa ô trống**: hoa mới chỉ mọc vào ô trống. Mỗi cụm 3×3 nên đứng riêng, đừng trồng kín thành mảng lớn.\n**Nhờ bạn bè tưới**: tỉ lệ ra màu mới cao hơn. Trời mưa hay tuyết thì không cần tự tưới.\n**Thu hoa khoảng ngày thứ 3**: trồng ngày 1 thì khoảng ngày 3 hái được.',
      },
      {
        title: '3 kiểu xếp hoa để lai',
        text: 'Theo người chơi (wiki chưa ghi): có 3 kiểu xếp hay dùng. Kiểu nào cũng cần chừa ô trống xung quanh để hoa mới có chỗ mọc.',
        xepO: XEP_HOA,
        after: 'Kiểu 1 đặt kín cụm 3×3 nên phải chừa đất trống bên ngoài cụm. Kiểu 2 và 3 có sẵn ô trống bên trong.',
      },
      {
        title: 'Chất lượng hoa: càng cao càng đỡ tốn',
        text: 'Hoa có 4 mức chất lượng. Hoa trồng từ hạt mua ở cửa hàng là chất lượng thường (trắng); chất lượng xanh, tím, vàng chỉ có khi lai. Chất lượng càng cao thì nhuộm càng tốn ít hoa.\n(Theo người chơi, wiki chưa ghi phần này.)',
        table: {
          head: ['Chất lượng', 'Lấy ở đâu', 'Nhuộm cả bộ cần'],
          rows: [
            ['Thường (trắng)', 'Trồng từ hạt mua ở cửa hàng', 'khoảng 30 bông'],
            ['Xanh', 'Chỉ có khi lai', 'khoảng 3 bông'],
            ['Tím', 'Chỉ có khi lai', 'khoảng 2 bông'],
            ['Vàng', 'Chỉ có khi lai, khó ra nhất', 'Nên để đổi bọt ma thuật'],
          ],
        },
        after: '**Hoa vàng rất quý**: đem đổi lấy bọt ma thuật (xem mẹo cuối), đừng dùng phí.\n**Đừng hái mãi cây giống**: cây màu mới hái khoảng 6–7 lần sẽ nhạt về chất lượng thường, màu cũng ngẫu nhiên lại. Đang có màu đẹp thì thu hoạch sớm.\n**Hoa đào lên trồng chỗ khác vẫn lai được**: cả hoa gieo từ hạt lẫn hoa chuyển chỗ đều tham gia lai.',
      },
      {
        title: 'Nhuộm bằng hoa: 30 bông ra một hệ màu',
        text: 'Theo wiki, hoa dùng để tặng hàng xóm hoặc nhuộm ở Hair Dye Salon.\nCách nhuộm cả bộ (theo người chơi): chọn ít nhất 1 loại hoa, mỗi loại 30 bông chất lượng thường (hoa chất lượng cao cần ít hơn). Game cho biết trước sẽ ra **hệ màu** nào, rồi chọn ngẫu nhiên 1 trong 6 sắc của hệ đó, mỗi sắc 1/6. Hoa đã dùng không được trả lại.\nPhối 2 loại hoa sẽ quyết định ra hệ màu nào. Ví dụ 30 [[Teal Mooncycle Rose]] + 30 [[Blue Mooncycle Rose]] ra hệ xanh lá.',
        mau: [
          { ten: 'Hệ đỏ', ghiChu: 'có công thức riêng', mau: ['#9a3a4a', '#bd4f46', '#ee4565', '#7f3440', '#fd9493', '#721118'] },
          { ten: 'Hệ cam', mau: ['#fc9123', '#f7a467', '#c49356', '#d77e36', '#fdb47b', '#dd9371'] },
          { ten: 'Hệ vàng sữa', mau: ['#fef6d2', '#fee788', '#d6b04b', '#fbf8d2', '#feea98', '#bdaf69'] },
          { ten: 'Hệ xanh lá', mau: ['#60a010', '#8bf6a7', '#5b8849', '#a6d747', '#7ecc66', '#225f1a'] },
          { ten: 'Hệ xanh dương', mau: ['#1e89b0', '#85c6f4', '#324d68', '#95dafe', '#8eaafe', '#6a98cf'] },
          { ten: 'Hệ xanh lam', mau: ['#167374', '#1e6a65', '#8bbbad', '#40a7a9', '#84e5dd', '#479aa5'] },
          { ten: 'Hệ tím', mau: ['#8c70bc', '#dad9ee', '#bc9eda', '#b69ad5', '#6c53d0', '#522866'] },
          { ten: 'Hệ hồng', mau: ['#fa8bb5', '#fcafae', '#f2abac', '#d24f74', '#febecb', '#ff6e93'] },
          { ten: 'Hệ xám trắng', ghiChu: 'có công thức riêng', mau: ['#f1f2f6', '#999793', '#a9b3b9', '#fce3e2', '#cddfeb', '#b5a8b6'] },
          { ten: 'Hệ nâu đậm', ghiChu: 'có công thức riêng', mau: ['#52443b', '#433122', '#636071', '#51454b', '#6d6e4c', '#5a5444'] },
        ],
        after: 'Ô màu lấy từ ảnh minh hoạ của người chơi (vẽ tay), màu thật trong game là chuẩn. Hệ đỏ, xám trắng, nâu đậm có công thức riêng do vài người chơi ghi nhận, bộ ảnh chưa ghi rõ.',
      },
      {
        title: 'Đổi hoa chất lượng vàng lấy bọt ma thuật',
        text: 'Ở cửa hàng bọt ma thuật của Ni Ni (khu Phố Sao), đem hoa chất lượng vàng đổi lấy bọt ma thuật. Mỗi bọt = 1 lần nhuộm.\nSố lần đổi có giới hạn, làm mới theo chu kỳ, nhớ đổi kịp.\nBọt ma thuật còn có trong quà banner và bán ở cửa hàng.\nKhi nhuộm có 2 cách: "Nhuộm toàn bộ" và "Nhuộm theo từng màu"; lần nào cũng ra ngẫu nhiên 1 màu trong hệ.\n(Theo người chơi. Chưa rõ tên tiếng Anh của Ni Ni, Phố Sao, bọt ma thuật — sẽ sửa khi wiki có.)',
      },
    ],
  },
  {
    title: 'Trồng rau quả: tươi tốt, kì dị, Dreamcrown',
    blurb: 'Theo wiki. Ví dụ dùng Corn; loại rau quả nào cũng làm giống vậy.',
    tips: [
      {
        title: 'Cây tươi tốt (Plump)',
        text: 'Trồng nhiều cây **cùng loại** sát nhau và tưới đúng ngày thì có thể ra [[Plump Corn]]. Mở từ kỹ năng trồng trọt cấp 1. Hình chỉ là một cách xếp ví dụ, wiki chỉ ghi "trồng gần nhau".',
        nhomHoa: [{ ten: 'Một hạt có thể ra 4 dạng (chưa kể dạng còi cọc khi quên tưới):', hoa: [['Corn', 'Corn'], ['Strange Corn', 'Strange Corn'], ['Plump Corn', 'Plump Corn'], ['Dreamcrown Corn', 'Dreamcrown Corn']] }],
        xepO: { hinh: [{ o: Array(9).fill('Corn'), ra: 'Plump Corn' }] },
      },
      {
        title: 'Cây kì dị (Strange)',
        text: 'Trồng **khác loại** sát nhau và tưới đúng ngày thì có thể ra [[Strange Corn]]. Mở từ kỹ năng trồng trọt cấp 1. Hình chỉ là một cách xếp ví dụ.',
        xepO: { hinh: [{ o: ['Corn', 'Cabbage', 'Corn', 'Cabbage', 'Corn', 'Cabbage', 'Corn', 'Cabbage', 'Corn'], ra: 'Strange Corn' }] },
      },
      {
        title: 'Cây Dreamcrown',
        text: 'Mở ở kỹ năng trồng trọt cấp 6. Cần vùng 2×3: hai ô giữa đặt 1 cây kì dị và 1 cây tươi tốt **cùng loại** (đào lên chuyển chỗ được), 4 ô còn lại gieo hạt mới. Thành công thì cây kì dị, cây tươi tốt và 2 hạt biến thành 1 cây Dreamcrown to 4 ô, chất lượng cao nhất.',
        xepO: { hinh: [{ o: ['Corn Seeds', 'Strange Corn', 'Corn Seeds', 'Corn Seeds', 'Plump Corn', 'Corn Seeds'], ra: 'Dreamcrown Corn' }] },
      },
    ],
  },
];
