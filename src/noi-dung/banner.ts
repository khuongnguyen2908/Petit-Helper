/**
 * Thông tin chung về Starsea Call (quay banner) — viết tay theo trang "Starsea Call" của wiki.
 * Script lấy dữ liệu không đụng tới file này; danh sách banner thì script lấy mỗi ngày (public/data/banners.json).
 * Số liệu wiki ghi lại từ bản Final Beta Test: game ra bản chính thức có thể khác, khi wiki sửa thì sửa theo.
 */

export interface BannerRule {
  /** Giá một lượt quay */
  cost: string;
  /** Tỉ lệ ra MỖI MÓN theo độ hiếm: [độ hiếm, tỉ lệ, ghi chú] */
  rates?: [string, string, string?][];
  /** Trùng món thì đổi thành gì: [độ hiếm, số lượng] */
  dupes?: { currency: string; list: [string, string][] };
  extra?: string[];
}

export const BANNER_NOTE = 'Số liệu wiki ghi lại từ bản thử nghiệm cuối (Final Beta Test), bản chính thức có thể khác.';

export const STARSEA_GRACE = {
  title: "Starsea's Grace (chỉ banner New Curios)",
  text: 'Quay đủ số lượt trên một banner thì nhận thêm Lucasprout:',
  steps: [['5 lượt', 100], ['25 lượt', 200], ['60 lượt', 200], ['95 lượt', 200], ['130 lượt', 200]] as [string, number][],
};

/** Theo loại banner + chủ đề (đồ mặc / nội thất). */
export function bannerRule(type: string, theme?: string): BannerRule | null {
  if (type === 'New Curios' && theme === 'outfit') {
    return {
      cost: '1 Curio Sea Whistle, hoặc 80 Starberry / 80 Lucasprout',
      rates: [
        ['Miracle', '0.0365%'],
        ['Stellar', '0.7109% – 1.0208%', 'tuỳ món'],
        ['Rare', '8.1375%'],
        ['Uncommon', '15.1125%'],
      ],
      dupes: { currency: 'Curio Cloth', list: [['Miracle', '20'], ['Stellar', '10 – 15'], ['Rare', '4'], ['Uncommon', '1']] },
    };
  }
  if (type === 'New Curios') {
    return {
      cost: '1 Curio Sea Whistle, hoặc 80 Starberry / 80 Lucasprout',
      rates: [['Miracle', '0.35%'], ['Stellar', '0.70%'], ['Rare', '7.75%']],
      dupes: { currency: 'Curio Block', list: [['Miracle', '20'], ['Stellar', '10'], ['Rare', '2']] },
    };
  }
  if (type === 'Seasonal Goods') {
    return {
      cost: '1 Sea Whistle, hoặc 60 Starberry / 60 Lucasprout',
      extra: [
        'Banner này không cho món trực tiếp: mỗi lượt ra Yarn (banner đồ mặc) hoặc Block (banner nội thất), số lượng và tỉ lệ ghi ở phần Món trong banner. Dùng chúng để đổi món trong cửa hàng của banner.',
        "Banner này không có Starsea's Grace.",
      ],
    };
  }
  return null;
}
