import { INFO_SECTION } from '../sections';
import { Img } from '../components/ui';

/** Trang Thông tin (#/thong-tin): người làm web + giới thiệu Petit Helper. Chữ viết tay ngay trong file này. */
const AUTHOR = {
  name: 'Khương Nguyễn',
  nick: 'Flynt',
  avatar: './anh/avatar-flynt.webp',
  photo: './anh/flynt.webp',
  facebook: 'https://www.facebook.com/quiba.nha/',
};

export function About() {
  return (
    <div className="about-page">
      <div className="page-head">
        <Img file={INFO_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Thông tin</h1>
          <p className="muted">Ai làm Petit Helper, làm để làm gì, và dữ liệu lấy từ đâu.</p>
        </div>
      </div>

      <section className="panel author-card">
        <a className="author-avatar" href={AUTHOR.photo} target="_blank" rel="noopener noreferrer" title="Xem ảnh đầy đủ">
          <img src={AUTHOR.avatar} alt={`Ảnh của ${AUTHOR.name}`} width={140} height={140} />
        </a>
        <div className="author-text">
          <p className="author-role">Người làm web</p>
          <h2>{AUTHOR.name} <span className="author-nick">({AUTHOR.nick})</span></h2>
          <p>
            Ban ngày làm game, tối về chơi game, cuối tuần thì… làm web cho game. Lỡ mê Petit Planet quá nên dựng luôn cuốn
            sổ tay này, để khỏi phải vừa giữ cần câu vừa lật wiki tiếng Anh.
          </p>
          <p>
            Mục tiêu hiện tại: lai đủ màu hoa, gom đủ bộ sưu tập, và câu được con cá hiếm mà không bị đứt dây.
            Hành tinh chưa đẹp lắm, nhưng đã có rất nhiều cỏ dại.
          </p>
          <a className="btn" href={AUTHOR.facebook} target="_blank" rel="noopener noreferrer">
            <svg viewBox="0 0 24 24" aria-hidden="true" className="fb-icon"><path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v6h4v-6h3l.5-4h-3.5V8.9c0-.6.4-.9 1-.9z" /></svg>
            Facebook của Flynt
          </a>
        </div>
      </section>

      <section className="panel">
        <h2>Về Petit Helper</h2>
        <ul className="about-list">
          <li><b>Web cá nhân, phi thương mại.</b> Làm cho vui và cho những ai yêu thích Petit Planet. Không quảng cáo, không thu phí, không bán gì cả.</li>
          <li><b>Tiếng Việt, tên đồ giữ tiếng Anh</b> như trong game, để gõ tìm và nhận ra món đồ cho dễ.</li>
          <li><b>Không thu thập dữ liệu của bạn.</b> Nút “Đã có” chỉ lưu trên máy và trình duyệt bạn đang dùng.</li>
          <li><b>Không phải web chính thức</b>, không liên quan tới HoYoverse hay đội làm Petit Planet.</li>
        </ul>
      </section>

      <section className="panel">
        <h2>Dữ liệu lấy từ đâu</h2>
        <ul className="about-list">
          <li>
            Sinh vật, nội thất, quần áo, món ăn, hàng xóm, hướng dẫn: lấy từ{' '}
            <a href="https://petitplanet.wiki" target="_blank" rel="noopener noreferrer">The Petit Planet Wiki</a> theo giấy phép{' '}
            <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>.
            Web tự cập nhật mỗi sáng lúc 6:00. Cảm ơn các bạn biên tập wiki!
          </li>
          <li>Mẹo và Hỏi đáp: tự viết lại, có tổng hợp từ video và bài viết của cộng đồng; mục nào lấy từ đâu đều ghi nguồn.</li>
          <li>Thấy chỗ nào sai hay muốn góp ý thì nhắn Flynt qua Facebook ở trên nhé.</li>
        </ul>
      </section>
    </div>
  );
}
