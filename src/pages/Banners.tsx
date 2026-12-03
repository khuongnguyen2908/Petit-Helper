import { useEffect, useState } from 'react';
import { useJson, qualityRank, fmt } from '../lib/data';
import { href } from '../lib/router';
import { useResolver, type Resolver } from '../lib/links';
import { useT } from '../lib/lang';
import { BANNER_SECTION } from '../sections';
import { bannerRule, BANNER_NOTE, STARSEA_GRACE } from '../noi-dung/banner';
import { Img, QualityPill, WikiLink, Loading, ErrorBox, StateBox } from '../components/ui';

/** Một banner (Starsea Call) — sinh ra bởi scripts/lay-du-lieu.mjs → public/data/banners.json */
export interface Banner {
  page_name: string;
  /** Tên bản thử nghiệm (vd "Final Beta Test") nếu là banner của bản thử nghiệm */
  beta?: string | null;
  /** Ô chờ: banner wiki chỉ nhắc tên ở trang banner khác (chưa có trang riêng) — đây là banner chạy cùng */
  with?: Banner;
  name: string;
  image: string | null;
  type: string;
  theme?: 'furniture' | 'outfit' | null;
  start: string | null;
  end: string | null;
  alongside: string[];
  announcement: string | null;
  quote: string | null;
  rules: string[];
  drops: { name: string; x?: number; rate?: string; quality?: string }[];
  currency: string | null;
  shop: { name: string; price: number | null; limit: number | null }[];
}

type Status = 'dang-chay' | 'sap-toi' | 'ket-thuc' | 'thu-nghiem';
const STATUS_LABEL: Record<Status, string> = { 'dang-chay': 'Đang chạy', 'sap-toi': 'Sắp tới', 'ket-thuc': 'Đã kết thúc', 'thu-nghiem': 'Bản thử nghiệm' };
const dateSuffix = /\/\d{4}-\d{2}-\d{2}$/;

/** Banner trong dữ liệu + ô chờ cho banner "chạy cùng" mà wiki chưa có trang riêng. */
export function withPlaceholders(data: Banner[]): Banner[] {
  const have = new Set(data.map((b) => b.page_name));
  const extra: Banner[] = [];
  for (const b of data) {
    for (const a of b.alongside) {
      if (have.has(a)) continue;
      have.add(a);
      extra.push({
        page_name: a, name: a.replace(dateSuffix, ''), with: b, beta: b.beta, image: null, type: '', start: null, end: null,
        alongside: [], announcement: null, quote: null, rules: [], drops: [], currency: null, shop: [],
      });
    }
  }
  return [...data, ...extra];
}
const THEME_LABEL = { outfit: 'Đồ mặc', furniture: 'Nội thất' } as const;

export function bannerStatus(b: Banner, now: number): Status {
  if (b.beta) return 'thu-nghiem';
  if (b.with) return bannerStatus(b.with, now);
  const start = b.start ? Date.parse(b.start) : NaN;
  const end = b.end ? Date.parse(b.end) : NaN;
  if (start > now) return 'sap-toi';
  if (!(end < now)) return 'dang-chay';
  return 'ket-thuc';
}

/** Giờ Việt Nam, vd "9:00 Thứ Sáu, 4/12/2026". */
export function vnTime(iso: string | null, withWeekday = true): string {
  if (!iso) return 'chưa rõ';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'chưa rõ';
  const opt: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'numeric', year: 'numeric' };
  if (withWeekday) opt.weekday = 'long';
  return d.toLocaleString('vi-VN', opt);
}

/** "12 ngày 3 giờ" / "3 giờ 20 phút" / "45 phút" */
export function leftText(ms: number): string {
  const m = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(m / 1440), h = Math.floor(m / 60) % 24, mm = m % 60;
  if (d > 0) return `${d} ngày ${h} giờ`;
  if (h > 0) return `${h} giờ ${mm} phút`;
  return `${mm} phút`;
}

export function useNow(stepMs = 30000): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), stepMs);
    return () => clearInterval(t);
  }, [stepMs]);
  return now;
}

function statusLine(b: Banner, now: number): string {
  if (b.with) return `Chạy cùng ${b.with.name} · wiki chưa có trang, giờ chưa rõ`;
  const s = bannerStatus(b, now);
  if (s === 'thu-nghiem') return `${b.beta} · ${vnTime(b.start, false)} → ${vnTime(b.end, false)}`;
  if (s === 'sap-toi') return `Bắt đầu sau ${leftText(Date.parse(b.start!) - now)}`;
  if (s === 'dang-chay') return b.end ? `Còn ${leftText(Date.parse(b.end) - now)}` : 'Đang chạy';
  return `Kết thúc ${vnTime(b.end, false)}`;
}

/** Ô banner dùng ở danh sách và Trang chủ. */
export function BannerCard({ b, now }: { b: Banner; now: number }) {
  const s = bannerStatus(b, now);
  return (
    <a className={`banner-card ${s}${b.with ? ' cho' : ''}`} href={href(BANNER_SECTION.id, (b.with ?? b).page_name)}>
      <div className="banner-art"><Img file={b.image ?? undefined} size={800} alt={b.name} /></div>
      <div className="banner-info">
        <span className={`banner-status ${s}`}>{STATUS_LABEL[s]}</span>
        <b>{b.name}</b>
        <span className="muted small">{b.with ? 'Chưa có thông tin' : b.type}{b.theme ? ` · ${THEME_LABEL[b.theme]}` : ''}</span>
        <span className="banner-left">{statusLine(b, now)}</span>
      </div>
    </a>
  );
}

export function Banners() {
  const { data, error } = useJson<Banner[]>('banners.json');
  const now = useNow();
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Loading />;
  const all = withPlaceholders(data);
  const groups: [Status, Banner[]][] = (['dang-chay', 'sap-toi', 'ket-thuc', 'thu-nghiem'] as Status[]).map((s) => {
    const list = all.filter((b) => bannerStatus(b, now) === s);
    // Đang chạy / sắp tới: cái gần nhất lên trước; đã kết thúc: mới nhất lên trước
    // Ô chờ xếp theo banner chạy cùng, ngay sau nó
    const desc = s === 'ket-thuc' || s === 'thu-nghiem';
    const t = (x: Banner) => {
      const o = x.with ?? x;
      return (Date.parse((s === 'sap-toi' ? o.start : o.end) ?? '') || 0) + (x.with ? (desc ? -1 : 1) : 0);
    };
    list.sort((a, b) => (desc ? t(b) - t(a) : t(a) - t(b)));
    return [s, list];
  });
  return (
    <div>
      <div className="page-head">
        <Img file={BANNER_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Banner</h1>
          <p className="muted">Các đợt quay Starsea Call: món có trong banner, tỉ lệ, giá mỗi lượt. Giờ đã đổi sang giờ Việt Nam.</p>
        </div>
      </div>
      {groups.filter(([s, list]) => s === 'dang-chay' || s === 'sap-toi' || list.length > 0).map(([s, list]) => (
        <section key={s} className="banner-group">
          <h2>{STATUS_LABEL[s]} <span className="muted small">({list.length})</span></h2>
          {s === 'thu-nghiem' && (
            <p className="muted">Banner của các đợt thử nghiệm trước khi game ra chính thức (wiki ghi lại). Để tham khảo món và tỉ lệ, không còn quay được.</p>
          )}
          {list.length === 0 ? (
            <p className="muted">{s === 'dang-chay' ? 'Hiện chưa có banner nào đang chạy.' : s === 'sap-toi' ? 'Wiki chưa đăng banner sắp tới.' : 'Chưa có.'}</p>
          ) : (
            <ul className="banner-grid">
              {list.map((b) => <li key={b.page_name}><BannerCard b={b} now={now} /></li>)}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}

export function BannerDetail({ name }: { name: string }) {
  const { data, error } = useJson<Banner[]>('banners.json');
  const resolver = useResolver();
  const t = useT();
  const now = useNow(1000);
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Loading />;
  const b = data.find((x) => x.page_name === name);
  if (!b) return <StateBox>Không tìm thấy banner “{name}”. <a href={href(BANNER_SECTION.id)}>Về danh sách</a></StateBox>;
  const s = bannerStatus(b, now);
  const rule = bannerRule(b.type, b.theme ?? undefined);
  const target = s === 'sap-toi' ? b.start : s === 'dang-chay' ? b.end : null;
  const left = target ? Date.parse(target) - now : 0;
  const parts = [Math.floor(left / 86400000), Math.floor(left / 3600000) % 24, Math.floor(left / 60000) % 60, Math.floor(left / 1000) % 60];

  return (
    <div className="banner-detail">
      <a className="back" href={href(BANNER_SECTION.id)}>← Banner</a>
      <div className="banner-hero">
        <div className="banner-hero-art"><Img file={b.image ?? undefined} size={800} alt={b.name} /></div>
        <div className="banner-hero-info">
          <span className={`banner-status ${s}`}>{STATUS_LABEL[s]}</span>
          <h1>{b.name}</h1>
          <p className="muted">{b.type}{b.theme ? ` · ${THEME_LABEL[b.theme]}` : ''}</p>
          <dl className="banner-times">
            <div><dt>Bắt đầu</dt><dd>{vnTime(b.start)}</dd></div>
            <div><dt>Kết thúc</dt><dd>{vnTime(b.end)}</dd></div>
          </dl>
          <p className="muted small">Đã đổi sang giờ Việt Nam (wiki ghi giờ UTC+8, nhanh hơn Việt Nam 1 tiếng).</p>
          {b.beta && <p className="banner-beta-note">Banner của bản thử nghiệm <b>{b.beta}</b> (trước khi game ra chính thức), không còn quay được. Món và tỉ lệ để tham khảo.</p>}
          {target && left > 0 && (
            <div className="banner-countdown" role="timer">
              <span>{s === 'sap-toi' ? 'Bắt đầu sau' : 'Còn'}</span>
              {parts.map((v, i) => (
                <div key={i}><b>{String(v).padStart(2, '0')}</b><small>{['ngày', 'giờ', 'phút', 'giây'][i]}</small></div>
              ))}
            </div>
          )}
          <p className="banner-links">
            <WikiLink title={b.page_name} />
            {b.announcement && <> · <a href={b.announcement} target="_blank" rel="noopener noreferrer">Thông báo của game</a></>}
          </p>
        </div>
      </div>

      {b.quote && <blockquote className="quote">{t(b.quote)}</blockquote>}

      {b.alongside.length > 0 && (
        <p>
          Chạy cùng lúc với:{' '}
          {b.alongside.map((a, i) => {
            const other = data.find((x) => x.page_name === a);
            const label = a.replace(/\/\d{4}-\d{2}-\d{2}$/, '');
            return <span key={a}>{i > 0 && ', '}{other ? <a href={href(BANNER_SECTION.id, a)}>{label}</a> : <b>{label}</b>}</span>;
          })}
          {b.alongside.some((a) => !data.find((x) => x.page_name === a)) && <span className="muted"> (wiki chưa có trang riêng)</span>}
        </p>
      )}

      <section className="panel">
        <h2>Món trong banner <span className="muted small">({b.drops.length})</span></h2>
        <DropGrid drops={b.drops} resolver={resolver} />
      </section>

      {rule && (
        <section className="panel">
          <h2>Quay thế nào</h2>
          <p><b>Mỗi lượt:</b> {rule.cost}. Quay 10 lượt một lần thì tốn gấp 10.</p>
          {rule.rates && (
            <div className="banner-table">
              <table>
                <thead><tr><th>Độ hiếm</th><th>Tỉ lệ ra mỗi món</th>{rule.dupes && <th>Trùng món đổi thành</th>}</tr></thead>
                <tbody>
                  {rule.rates.map(([q, r, note]) => (
                    <tr key={q}>
                      <td><QualityPill q={q} /></td>
                      <td>{r}{note && <div className="muted small">{note}</div>}</td>
                      {rule.dupes && <td>{rule.dupes.list.find(([dq]) => dq === q)?.[1] ?? '—'} {rule.dupes.currency}</td>}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {rule.extra?.map((x) => <p key={x}>{x}</p>)}
          {b.type === 'New Curios' && (
            <>
              <h3>{STARSEA_GRACE.title}</h3>
              <p>{STARSEA_GRACE.text} {STARSEA_GRACE.steps.map(([n, v]) => `${n}: ${v}`).join(' · ')}.</p>
            </>
          )}
          <p className="muted small">{BANNER_NOTE}</p>
        </section>
      )}

      {b.rules.length > 0 && (
        <section className="panel">
          <h2>Luật của banner này</h2>
          <ul className="banner-rules">{b.rules.map((r) => <li key={r}>{t(r)}</li>)}</ul>
        </section>
      )}

      {b.shop.length > 0 && (
        <section className="panel">
          <h2>Cửa hàng đổi{b.currency ? ` bằng ${b.currency}` : ''}</h2>
          <div className="banner-table">
            <table>
              <thead><tr><th>Món</th><th>Giá</th><th>Giới hạn</th></tr></thead>
              <tbody>
                {b.shop.map((it) => {
                  const to = resolver.resolve(it.name);
                  return (
                    <tr key={it.name}>
                      <td>{to ? <a href={to}>{it.name}</a> : it.name}</td>
                      <td>{it.price != null ? fmt(it.price) : '—'}</td>
                      <td>{it.limit != null ? `${it.limit} lần` : 'Không giới hạn'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}

function DropGrid({ drops, resolver }: { drops: Banner['drops']; resolver: Resolver }) {
  const list = drops
    .map((d) => {
      const e = resolver.entry(d.name);
      return { ...d, image: e?.[2], quality: d.quality ?? e?.[3], to: resolver.resolve(d.name) };
    })
    .sort((a, b) => qualityRank(b.quality) - qualityRank(a.quality));
  return (
    <ul className="drop-grid">
      {list.map((d, i) => {
        const body = (
          <>
            <Img file={d.image} size={64} alt={d.name} />
            <span className="drop-name">{d.name}{d.x && d.x > 1 ? ` ×${d.x}` : ''}</span>
            <span className="drop-meta">
              {d.quality && <QualityPill q={d.quality} />}
              {d.rate && <span className="drop-rate">{d.rate}</span>}
            </span>
          </>
        );
        return <li key={`${d.name}-${d.x ?? 1}-${i}`}>{d.to ? <a href={d.to}>{body}</a> : <div>{body}</div>}</li>;
      })}
    </ul>
  );
}
