import { useEffect, useRef, useState } from 'react';
import { useJson } from '../lib/data';
import { href } from '../lib/router';
import { useResolver, type Resolver } from '../lib/links';
import { CODE_SECTION } from '../sections';
import { Img, Loading, ErrorBox, StateBox } from '../components/ui';
import { useNow } from './Banners';

/** Một dòng code — sinh ra bởi scripts/lay-code.mjs → public/data/codes.json */
export interface CodeRow {
  /** Một hoặc nhiều code cùng nhóm (dùng 1 code thì các code còn lại không dùng được nữa) */
  codes: string[];
  /** Wiki ghi đây không phải code (vd link tới trang nhận code) */
  notACode?: boolean;
  link?: string;
  server: string;
  serverText: string;
  /** [tên món, số lượng] */
  rewards: [string, number][];
  found: string | null;
  /** Lúc hết hạn (ISO, UTC); null = wiki không ghi ngày */
  expires: string | null;
  expiryText: string | null;
  notes: string | null;
  source?: { url: string; text: string };
}
export interface CodeData { page: string; wikiUpdated: string; list: CodeRow[] }

export function isExpired(r: CodeRow, now: number): boolean {
  return r.expires != null && Date.parse(r.expires) < now;
}

/** "2027-01-03" → "03/01/2027" */
function viDate(s: string): string {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
}

function expiryLabel(r: CodeRow, now: number): string {
  if (!r.expires) {
    if (r.expiryText && /indefinite/i.test(r.expiryText)) return 'Không ghi hạn (vẫn có thể bị thu hồi)';
    return r.expiryText ? `Hạn: ${r.expiryText}` : 'Chưa rõ hạn';
  }
  const day = r.expiryText && /^\d{4}-\d{2}-\d{2}$/.test(r.expiryText)
    ? viDate(r.expiryText)
    : new Date(r.expires).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' });
  const left = Date.parse(r.expires) - now;
  if (left < 0) return `Hết hạn ${day}`;
  const days = Math.floor(left / 86400000);
  const rest = days >= 1 ? `còn ${days} ngày` : `còn ${Math.max(1, Math.ceil(left / 3600000))} giờ`;
  return `Hết hạn ${day} · ${rest}`;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Trình duyệt cũ / không cho dùng clipboard: chép kiểu cũ
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  }
}

export function CopyButton({ code }: { code: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const onClick = async () => {
    const ok = await copyText(code);
    setState(ok ? 'ok' : 'fail');
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState('idle'), 2000);
  };
  return (
    <button type="button" className={`btn code-copy${state === 'ok' ? ' done' : ''}`} onClick={onClick} aria-label={`Chép code ${code}`}>
      <span aria-live="polite">{state === 'ok' ? 'Đã chép ✓' : state === 'fail' ? 'Không chép được' : 'Chép'}</span>
    </button>
  );
}

function CodeValue({ r, expired }: { r: CodeRow; expired: boolean }) {
  if (r.notACode) {
    return (
      <div className="code-line">
        {r.link ? <a href={r.link} target="_blank" rel="noopener noreferrer">{r.codes[0]}</a> : <span>{r.codes[0]}</span>}
      </div>
    );
  }
  return (
    <>
      {r.codes.map((c) => (
        <div key={c} className="code-line">
          <code className="code-text">{c}</code>
          {!expired && <CopyButton code={c} />}
        </div>
      ))}
    </>
  );
}

function Rewards({ rewards, resolver, size = 40 }: { rewards: CodeRow['rewards']; resolver: Resolver; size?: number }) {
  return (
    <ul className="code-rewards">
      {rewards.map(([name, n]) => {
        const to = resolver.resolve(name);
        const body = (
          <>
            <Img file={resolver.entry(name)?.[2]} size={size} alt="" />
            <span>{name}{n > 1 ? ` ×${n.toLocaleString('vi-VN')}` : ''}</span>
          </>
        );
        return <li key={name}>{to ? <a href={to}>{body}</a> : <span>{body}</span>}</li>;
      })}
    </ul>
  );
}

function CodeCard({ r, now, resolver }: { r: CodeRow; now: number; resolver: Resolver }) {
  const expired = isExpired(r, now);
  return (
    <article className={`code-card${expired ? ' expired' : ''}`}>
      <div className="code-top">
        <div className="code-values"><CodeValue r={r} expired={expired} /></div>
        {expired && <span className="pill code-expired">Hết hạn</span>}
      </div>
      {r.codes.length > 1 && !r.notACode && (
        <p className="code-note">Dùng 1 code trong nhóm thì các code còn lại không dùng được nữa.</p>
      )}
      {r.rewards.length > 0 && <Rewards rewards={r.rewards} resolver={resolver} />}
      <dl className="code-meta">
        <div><dt>Hạn</dt><dd>{expiryLabel(r, now)}</dd></div>
        <div><dt>Máy chủ</dt><dd>{r.serverText}</dd></div>
        {r.found && <div><dt>Có từ</dt><dd>{viDate(r.found)}</dd></div>}
        {r.notes && <div><dt>Ghi chú</dt><dd>{r.notes}</dd></div>}
        {r.source && (
          <div><dt>Nguồn</dt><dd><a href={r.source.url} target="_blank" rel="noopener noreferrer">{r.source.text}</a></dd></div>
        )}
      </dl>
    </article>
  );
}

/** Code chưa hết hạn: hạn gần nhất lên trước (chưa rõ hạn để cuối); code hết hạn: hết gần đây nhất lên trước. */
export function splitCodes(list: CodeRow[], now: number): { active: CodeRow[]; expired: CodeRow[] } {
  const t = (r: CodeRow) => (r.expires ? Date.parse(r.expires) : Infinity);
  const active = list.filter((r) => !isExpired(r, now)).sort((a, b) => t(a) - t(b));
  const expired = list.filter((r) => isExpired(r, now)).sort((a, b) => t(b) - t(a));
  return { active, expired };
}

export function Codes() {
  const { data, error } = useJson<CodeData>('codes.json');
  const resolver = useResolver();
  const now = useNow();
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Loading />;
  const { active, expired } = splitCodes(data.list, now);
  return (
    <div>
      <div className="page-head">
        <Img file={CODE_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Code game</h1>
          <p className="muted">Nhập code trong game: <b>Settings ➤ Account ➤ Redemption Code</b>. Bấm <b>Chép</b> để chép code.</p>
        </div>
      </div>

      <section className="code-group">
        <h2>Còn dùng được <span className="muted small">({active.length})</span></h2>
        {active.length === 0
          ? <StateBox>Chưa có code nào còn hạn.</StateBox>
          : <div className="code-grid">{active.map((r) => <CodeCard key={r.codes.join(';')} r={r} now={now} resolver={resolver} />)}</div>}
      </section>

      {expired.length > 0 && (
        <section className="code-group">
          <h2>Đã hết hạn <span className="muted small">({expired.length})</span></h2>
          <div className="code-grid">{expired.map((r) => <CodeCard key={r.codes.join(';')} r={r} now={now} resolver={resolver} />)}</div>
        </section>
      )}

      <p className="muted small">
        Theo <a href={data.page} target="_blank" rel="noopener noreferrer">The Petit Planet Wiki</a>, web kiểm tra code mới mỗi giờ.
        Hạn tính theo giờ UTC. Code có thể hết lượt dùng sớm hơn hạn ghi.
      </p>
    </div>
  );
}

/** Ô "Code đang dùng được" ở Trang chủ — không có code còn hạn thì không hiện gì. */
export function HomeCodes() {
  const { data } = useJson<CodeData>('codes.json');
  const resolver = useResolver();
  const now = useNow();
  if (!data) return null;
  const { active } = splitCodes(data.list, now);
  if (!active.length) return null;
  return (
    <section className="panel home-codes">
      <div className="panel-head">
        <h2>Code đang dùng được</h2>
        <a href={href(CODE_SECTION.id)}>Xem tất cả →</a>
      </div>
      <ul className="home-code-list">
        {active.map((r) => (
          <li key={r.codes.join(';')}>
            <div className="code-values"><CodeValue r={r} expired={false} /></div>
            <Rewards rewards={r.rewards} resolver={resolver} size={32} />
            <span className="muted small">{expiryLabel(r, now)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
