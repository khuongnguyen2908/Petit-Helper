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
 */

import type { RichTableData } from '../components/RichText';

export interface Tip { title: string; text: string; table?: RichTableData; after?: string }
export interface TipGroup { title: string; blurb?: string; nguon?: string; tenNguon?: string; tips: Tip[] }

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
        title: 'Thu hoạch hết cây trồng lạ và cây tươi tốt',
        text: 'Cây trồng có nhiều dạng. Dạng lạ (dị thường) và dạng tươi tốt nên giữ lại một ít, vì chúng dùng để làm cây khổng lồ Dreamcrown (ví dụ [[Dreamcrown Carrot]]). Theo video, cấp trồng trọt 12 mới làm được Dreamcrown. Trước đó cứ thu hoạch, nhưng nhớ chừa lại.\n(Theo video, chưa đối chiếu wiki.)',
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
];
