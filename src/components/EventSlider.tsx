import { useEffect, useRef, useState } from 'react';
import { useJson } from '../lib/data';
import { href } from '../lib/router';
import { Img } from './ui';
import { leftText } from '../pages/Banners';

/** Một sự kiện của wiki (khung "Event Infobox"), script ghi ở public/data/events.json. */
export interface GameEvent {
  page_name: string;
  name: string;
  image: string | null;
  type: string | null; // In-Game | Web
  start: string | null; // ISO kèm múi giờ wiki (UTC+8)
  end: string | null; // null = không giới hạn
  details: string | null;
  desc: string | null;
}

export const EVENT_ROUTE = 'su-kien';

type Status = 'dang-chay' | 'sap-toi' | 'ket-thuc';

function eventStatus(e: GameEvent, now: number): Status {
  const start = e.start ? Date.parse(e.start) : NaN;
  const end = e.end ? Date.parse(e.end) : NaN;
  if (start > now) return 'sap-toi';
  if (end <= now) return 'ket-thuc';
  return 'dang-chay';
}

/**
 * Các slide của banner: sự kiện đang chạy, cái có ngày kết thúc và mới bắt đầu gần nhất lên đầu,
 * sự kiện không giới hạn xếp sau. Không có sự kiện nào đang chạy thì hiện các sự kiện sắp tới (gần nhất trước).
 * Sự kiện hết giờ tự rơi khỏi danh sách → banner tự đổi sang sự kiện kế tiếp.
 */
export function eventSlides(events: GameEvent[], now: number): { e: GameEvent; s: Status }[] {
  const t = (iso: string | null) => (iso ? Date.parse(iso) : 0) || 0;
  const running = events.filter((e) => eventStatus(e, now) === 'dang-chay');
  if (running.length) {
    const byStart = (a: GameEvent, b: GameEvent) => t(b.start) - t(a.start);
    return [...running.filter((e) => e.end).sort(byStart), ...running.filter((e) => !e.end).sort(byStart)].map((e) => ({ e, s: 'dang-chay' }));
  }
  return events
    .filter((e) => eventStatus(e, now) === 'sap-toi')
    .sort((a, b) => t(a.start) - t(b.start))
    .map((e) => ({ e, s: 'sap-toi' }));
}

/** "16/12 05:00" theo giờ Việt Nam; khác năm hiện tại thì thêm năm ("3/1/2027 04:59"). */
function vnShort(iso: string, now: number): string {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
      .formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  );
  const thisYear = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric' }).format(new Date(now));
  return `${p.day}/${p.month}${p.year !== thisYear ? '/' + p.year : ''} ${p.hour}:${p.minute}`;
}

function timeLine(e: GameEvent, now: number): string {
  if (!e.start) return 'Chưa rõ giờ';
  if (!e.end) return `Từ ${vnShort(e.start, now)} (giờ Việt Nam)`;
  return `${vnShort(e.start, now)} – ${vnShort(e.end, now)} (giờ Việt Nam)`;
}

function leftLine(e: GameEvent, s: Status, now: number): string {
  if (s === 'sap-toi') return `Bắt đầu sau ${leftText(Date.parse(e.start!) - now)}`;
  return e.end ? `Còn ${leftText(Date.parse(e.end) - now)}` : 'Không giới hạn';
}

const AUTO_MS = 7000;

/** Banner sự kiện lớn ở đầu Trang chủ; nhiều sự kiện thì tự trượt, có nút ‹ ›, chấm và vuốt trên điện thoại. */
export function EventSlider({ now }: { now: number }) {
  const { data } = useJson<GameEvent[]>('events.json');
  const slides = eventSlides(data ?? [], now);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = slides.length;
  const cur = n ? ((i % n) + n) % n : 0;
  const reduce = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    if (n < 2 || paused || reduce) return;
    const t = setTimeout(() => setI((x) => x + 1), AUTO_MS);
    return () => clearTimeout(t);
  }, [i, n, paused, reduce]);

  if (!n) return null;
  const go = (d: number) => setI(cur + d);

  return (
    <section
      className="event-slider"
      aria-roledescription="carousel"
      aria-label="Sự kiện"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(ev) => { touchX.current = ev.touches[0].clientX; setPaused(true); }}
      onTouchEnd={(ev) => {
        const x0 = touchX.current;
        touchX.current = null;
        if (x0 == null) return;
        const dx = ev.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
      }}
    >
      <div className="event-track" style={{ transform: `translateX(-${cur * 100}%)` }}>
        {slides.map(({ e, s }, k) => (
          <article
            key={e.page_name}
            className="event-slide"
            aria-roledescription="slide"
            aria-label={`${k + 1} / ${n}: ${e.name}`}
            aria-hidden={k !== cur}
          >
            <a className="event-art" href={href(EVENT_ROUTE, e.page_name)} tabIndex={k === cur ? 0 : -1}>
              <Img file={e.image ?? undefined} size={960} alt={e.name} eager />
            </a>
            <div className="event-info">
              <div className="event-tags">
                <span className={`event-label ${s}`}>{s === 'sap-toi' ? 'Sự kiện sắp tới' : 'Sự kiện đang diễn ra'}</span>
                {e.type === 'Web' && <span className="event-label web">Trên web</span>}
              </div>
              <h2>{e.name}</h2>
              <p className="event-time">{timeLine(e, now)}</p>
              <p className="event-left">{leftLine(e, s, now)}</p>
              <a className="btn event-more" href={href(EVENT_ROUTE, e.page_name)} tabIndex={k === cur ? 0 : -1}>Xem chi tiết →</a>
            </div>
          </article>
        ))}
      </div>
      {n > 1 && (
        <>
          <button type="button" className="event-nav prev" aria-label="Sự kiện trước" onClick={() => go(-1)}>‹</button>
          <button type="button" className="event-nav next" aria-label="Sự kiện sau" onClick={() => go(1)}>›</button>
          <div className="event-dots">
            {slides.map(({ e }, k) => (
              <button
                key={e.page_name}
                type="button"
                className={k === cur ? 'on' : ''}
                aria-label={`Sự kiện ${k + 1} / ${n}`}
                aria-current={k === cur}
                onClick={() => setI(k)}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
