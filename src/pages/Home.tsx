import { useEffect, useState } from 'react';
import { useJson, fmt, type Meta, type Row, type Countdown } from '../lib/data';
import { href } from '../lib/router';
import { useCollected } from '../lib/collected';
import { SECTIONS, BANNER_SECTION, NEIGHBOR_SECTION, GUIDE_SECTION, TIPS_SECTION, FAQ_SECTION, BREED_SECTION, COOK_SECTION, STARSEA_SECTION } from '../sections';
import { Img } from '../components/ui';
import { Planet } from '../components/Layout';
import { BannerCard, bannerStatus, useNow, withPlaceholders, type Banner } from './Banners';
import { HomeCodes } from './Codes';
import { EventSlider } from '../components/EventSlider';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** "December 8th" → số ngày tới sinh nhật kế tiếp (0 = hôm nay). */
export function daysUntilBirthday(b: string, now = new Date()): { days: number; month: number; day: number } | null {
  const m = b.toLowerCase().match(/([a-z]+)\s+(\d{1,2})/);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1]);
  const day = Number(m[2]);
  if (month < 0) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(now.getFullYear(), month, day);
  if (next < today) next = new Date(now.getFullYear() + 1, month, day);
  return { days: Math.round((next.getTime() - today.getTime()) / 86400000), month: month + 1, day };
}

export function Home() {
  const { data: meta } = useJson<Meta>('meta.json');
  const { data: neighbors } = useJson<Row[]>('neighbors.json');
  const { data: banners } = useJson<Banner[]>('banners.json');
  const now = useNow();
  // Banner đang chạy / sắp tới (bỏ banner đã hết và banner bản thử nghiệm); ô chờ đứng ngay sau banner chạy cùng
  const liveBanners = withPlaceholders(banners ?? [])
    .filter((b) => { const s = bannerStatus(b, now); return s === 'dang-chay' || s === 'sap-toi'; })
    .sort((a, b) => (Date.parse((a.with ?? a).start ?? '') || 0) - (Date.parse((b.with ?? b).start ?? '') || 0) || (a.with ? 1 : 0) - (b.with ? 1 : 0));
  const collected = useCollected();
  const haveBy = (id: string) => [...collected].filter((k) => k.startsWith(id + ':')).length;

  const birthdays = (neighbors ?? [])
    .map((n) => ({ n, b: n.birthday ? daysUntilBirthday(String(n.birthday)) : null }))
    .filter((x) => x.b)
    .sort((a, b) => a.b!.days - b.b!.days)
    .slice(0, 4);

  return (
    <div className="home">
      <EventSlider now={now} />
      <section className="hero">
        <Stars />
        <div className="hero-inner">
          <div className="hero-text">
            <h1><Planet size={44} /> Petit Helper</h1>
            <p>Sổ tay tra cứu cho người chơi <b>Petit Planet</b>: sinh vật, nội thất, quần áo, món ăn, hàng xóm. Dữ liệu lấy từ The Petit Planet Wiki, tự cập nhật mỗi ngày.</p>
          </div>
          {meta?.countdowns.filter(stillShown).map((c) => <CountdownCard key={c.title} c={c} />)}
        </div>
      </section>

      {liveBanners.length > 0 && (
        <section className="panel home-banners">
          <div className="panel-head">
            <h2>Banner đang chạy và sắp tới</h2>
            <a href={href(BANNER_SECTION.id)}>Xem tất cả →</a>
          </div>
          <ul className="banner-grid">
            {liveBanners.map((b) => <li key={b.page_name}><BannerCard b={b} now={now} /></li>)}
          </ul>
        </section>
      )}

      <HomeCodes />

      <section className="tiles" aria-label="Các mục">
        {SECTIONS.map((s) => (
          <a key={s.id} className="tile" href={href(s.id)}>
            <Img file={s.icon} size={64} alt="" className="tile-icon" />
            <div>
              <div className="tile-title">{s.label}</div>
              <div className="tile-sub">{s.blurb}</div>
              {meta && (
                <div className="tile-count">
                  {fmt(meta.counts[s.file] ?? 0)} món{haveBy(s.id) > 0 && <> · <b>{haveBy(s.id)}</b> đã có</>}
                </div>
              )}
            </div>
          </a>
        ))}
        <a className="tile" href={href(NEIGHBOR_SECTION.id)}>
          <Img file={NEIGHBOR_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">{NEIGHBOR_SECTION.label}</div>
            <div className="tile-sub">Sinh nhật, sở thích, món quà yêu thích của từng người.</div>
            {meta && <div className="tile-count">{meta.counts.neighbors} người</div>}
          </div>
        </a>
        <a className="tile" href={href(BANNER_SECTION.id)}>
          <Img file={BANNER_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">{BANNER_SECTION.label}</div>
            <div className="tile-sub">Banner đang chạy, sắp tới, món trong banner, tỉ lệ và giá quay.</div>
            {banners && <div className="tile-count">{banners.length} banner</div>}
          </div>
        </a>
        <a className="tile" href={href(GUIDE_SECTION.id)}>
          <Img file={GUIDE_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">{GUIDE_SECTION.label}</div>
            <div className="tile-sub">Chế tạo, cửa hàng, Luca Arbor, Starsea Voyage, Omni-Gallery…</div>
          </div>
        </a>
        <a className="tile" href={href(TIPS_SECTION.id)}>
          <Img file={TIPS_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">{TIPS_SECTION.label}</div>
            <div className="tile-sub">Mẹo khởi đầu, mẹo nên biết, 24 sai lầm người mới nên tránh.</div>
          </div>
        </a>
        <a className="tile" href={href(FAQ_SECTION.id)}>
          <Img file={FAQ_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">{FAQ_SECTION.label}</div>
            <div className="tile-sub">Câu hỏi thường gặp của người chơi, trả lời ngắn gọn.</div>
          </div>
        </a>
        <a className="tile" href={href(COOK_SECTION.id)}>
          <Img file={COOK_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">{COOK_SECTION.label}</div>
            <div className="tile-sub">Công thức nấu mọi món bằng hình: nguyên liệu, dụng cụ, lọc theo nguyên liệu.</div>
          </div>
        </a>
        <a className="tile" href={href(STARSEA_SECTION.id)}>
          <Img file={STARSEA_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">Starsea mùa Tuyết Rơi</div>
            <div className="tile-sub">12 Islet: sinh vật, hoa, quặng ở từng đảo, cách giải đố máy hát.</div>
          </div>
        </a>
        <a className="tile" href={href(BREED_SECTION.id)}>
          <Img file={BREED_SECTION.icon} size={64} alt="" className="tile-icon" />
          <div>
            <div className="tile-title">{BREED_SECTION.label}</div>
            <div className="tile-sub">Công thức lai mọi loài hoa: Hexia, Taffeh, đảo Islet.</div>
          </div>
        </a>
      </section>

      {birthdays.length > 0 && (
        <section className="panel">
          <h2>Sinh nhật hàng xóm sắp tới</h2>
          <ul className="bday-list">
            {birthdays.map(({ n, b }) => (
              <li key={n.page_name}>
                <a href={href(NEIGHBOR_SECTION.id, n.page_name)} className={b!.days === 0 ? 'today' : ''}>
                  <Img file={`${n.page_name} Icon.png`} size={64} alt={n.page_name} className="avatar" />
                  <div>
                    <b>{n.page_name}</b>
                    <span className="muted">{b!.day}/{b!.month}</span>
                  </div>
                  <span className="when">{b!.days === 0 ? 'Hôm nay!' : b!.days === 1 ? 'Ngày mai' : `còn ${b!.days} ngày`}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

/** Đếm ngược ẩn sau khi đã ra mắt / kết thúc được 7 ngày (đến lúc đó wiki thường đã đổi sang mốc mới). */
const SHOW_AFTER_MS = 7 * 86400000;
function stillShown(c: Countdown): boolean {
  const last = new Date(c.end ?? c.start).getTime();
  return Date.now() - last < SHOW_AFTER_MS;
}

function CountdownCard({ c }: { c: Countdown }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const start = new Date(c.start).getTime();
  const end = c.end ? new Date(c.end).getTime() : null;
  const left = start - now;
  const started = left <= 0;
  const ended = end != null && now > end;
  const target = started && end ? end - now : left;
  const d = Math.floor(target / 86400000), h = Math.floor(target / 3600000) % 24, m = Math.floor(target / 60000) % 60, s = Math.floor(target / 1000) % 60;
  const titleHref = c.link ? href('huong-dan', c.link) : undefined;
  return (
    <div className="countdown">
      <div className="countdown-label">{started ? (ended ? 'Đã kết thúc' : end ? 'Đang diễn ra — còn' : 'Đã ra mắt') : 'Ra mắt sau'}</div>
      <a className="countdown-title" href={titleHref}>{c.title}</a>
      {(!started || (end && !ended)) ? (
        <div className="countdown-time" role="timer">
          {[[d, 'ngày'], [h, 'giờ'], [m, 'phút'], [s, 'giây']].map(([v, l]) => (
            <div key={l as string}><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>
          ))}
        </div>
      ) : (
        <div className="countdown-done">Chúc bạn chơi vui!</div>
      )}
      <div className="muted small">{new Date(c.start).toLocaleString('vi-VN', { dateStyle: 'full', timeStyle: 'short' })}</div>
    </div>
  );
}

function Stars() {
  // Sao cố định (không ngẫu nhiên mỗi lần vẽ)
  const stars = Array.from({ length: 40 }, (_, i) => ({ x: (i * 37) % 100, y: (i * 61) % 100, r: (i % 3) + 1 }));
  return (
    <svg className="stars" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.12} />)}
    </svg>
  );
}
