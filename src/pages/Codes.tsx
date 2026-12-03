import { useCallback, useEffect, useRef, useState } from 'react';
import { useJson } from '../lib/data';
import { href } from '../lib/router';
import { useResolver, type Resolver } from '../lib/links';
import { CODE_SECTION } from '../sections';
import { Img, Loading, ErrorBox, StateBox } from '../components/ui';
import { getAdminKey } from '../lib/gop-y';
import {
  listManual, addManual, updateManual, deleteManual, setWikiHidden, parseRewards, manualExpiresAt, serverText,
  SERVER_OPTIONS, type ManualCode, type ManualInput,
} from '../lib/code-tay';
import { AdminBox } from './Feedback';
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

/** Một thẻ trên trang: code wiki hoặc code ghi tay. */
interface ShownCode extends CodeRow {
  key: string;
  /** Code ghi tay (máy chủ) */
  manual?: ManualCode;
  /** Code wiki đang bị ẩn (chỉ quản lý thấy) */
  wikiHidden?: boolean;
  /** Code ghi tay trùng code wiki (chỉ quản lý thấy) */
  onWiki?: boolean;
}

export function isExpired(r: CodeRow & { manual?: ManualCode }, now: number): boolean {
  if (r.manual?.expired) return true;
  return r.expires != null && Date.parse(r.expires) < now;
}

/** "2027-01-03" → "03/01/2027" */
function viDate(s: string): string {
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
}

function expiryLabel(r: ShownCode | CodeRow, now: number): string {
  const manual = (r as ShownCode).manual;
  if (manual?.expired) return 'Đã hết hạn';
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

const UNVERIFIED = <span className="pill code-unverified" title="Code ghi tay, chưa kiểm tra được">Chưa xác thực</span>;

/** Code ghi tay → dạng thẻ chung với code wiki. */
function fromManual(m: ManualCode): ShownCode {
  const src = m.source?.trim();
  const url = src?.match(/https?:\/\/\S+/)?.[0];
  return {
    key: `m:${m.id}`,
    manual: m,
    codes: [m.code],
    server: m.server,
    serverText: serverText(m.server),
    rewards: parseRewards(m.rewards),
    found: null,
    expires: manualExpiresAt(m.expires),
    expiryText: m.expires,
    notes: m.notes,
    ...(src ? { source: { url: url ?? '', text: src } } : {}),
  };
}

/** Gộp code wiki + ghi tay. Người xem: bỏ code wiki bị ẩn và bản ghi tay trùng wiki; quản lý thấy hết (có đánh dấu). */
function mergeCodes(wiki: CodeRow[], manual: { items: ManualCode[]; hidden: string[] } | null, admin: boolean): ShownCode[] {
  const hidden = new Set(manual?.hidden ?? []);
  // Code wiki đang hiện (code wiki bị ẩn thì bản ghi tay cùng code được hiện thay)
  const onWiki = new Set(wiki.filter((r) => !r.codes.some((c) => hidden.has(c))).flatMap((r) => r.codes.map((c) => c.toLowerCase())));
  const out: ShownCode[] = [];
  for (const r of wiki) {
    const wikiHidden = r.codes.some((c) => hidden.has(c));
    if (wikiHidden && !admin) continue;
    out.push({ ...r, key: `w:${r.codes.join(';')}`, wikiHidden });
  }
  for (const m of manual?.items ?? []) {
    const dup = onWiki.has(m.code.toLowerCase());
    if (dup && !admin) continue;
    out.push({ ...fromManual(m), onWiki: dup });
  }
  return out;
}

/** Danh sách code ghi tay + code wiki bị ẩn, tải từ máy chủ. data: undefined = đang tải, null = lỗi. */
function useManual() {
  const [data, setData] = useState<{ items: ManualCode[]; hidden: string[] } | null | undefined>(undefined);
  const reload = useCallback(async () => {
    try { setData(await listManual()); } catch { setData(null); }
  }, []);
  useEffect(() => { void reload(); }, [reload]);
  return { manual: data, reload };
}

function CodeCard({ r, now, resolver, admin, onChanged }: {
  r: ShownCode; now: number; resolver: Resolver; admin: string | null; onChanged: () => void;
}) {
  const expired = isExpired(r, now);
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const m = r.manual;

  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try { await fn(); onChanged(); } catch (e) { setError((e as Error).message); }
    setBusy(false);
  };

  if (editing && m && admin) {
    return (
      <article className="code-card">
        <CodeForm
          initial={m}
          submitLabel="Lưu"
          onCancel={() => setEditing(false)}
          onSubmit={async (v) => { await updateManual(m.id, v, admin); setEditing(false); onChanged(); }}
        />
      </article>
    );
  }

  return (
    <article className={`code-card${expired ? ' expired' : ''}${r.wikiHidden ? ' is-hidden' : ''}`}>
      <div className="code-top">
        <div className="code-values"><CodeValue r={r} expired={expired} /></div>
        <div className="code-tags">
          {m?.unverified && UNVERIFIED}
          {expired && <span className="pill code-expired">Hết hạn</span>}
          {r.wikiHidden && <span className="pill">Đang ẩn</span>}
        </div>
      </div>
      {m && !r.onWiki && <p className="code-note">Ghi tay, chưa có trên wiki.</p>}
      {r.onWiki && <p className="code-note code-warn">Đã có trên wiki, nên xoá bản ghi tay này.</p>}
      {r.codes.length > 1 && !r.notACode && (
        <p className="code-note">Dùng 1 code trong nhóm thì các code còn lại không dùng được nữa.</p>
      )}
      {r.rewards.length > 0 && <Rewards rewards={r.rewards} resolver={resolver} />}
      <dl className="code-meta">
        {r.rewards.length === 0 && <div><dt>Quà</dt><dd>Chưa rõ</dd></div>}
        <div><dt>Hạn</dt><dd>{expiryLabel(r, now)}</dd></div>
        <div><dt>Máy chủ</dt><dd>{r.serverText || 'Chưa rõ'}</dd></div>
        {r.found && <div><dt>Có từ</dt><dd>{viDate(r.found)}</dd></div>}
        {r.notes && <div><dt>Ghi chú</dt><dd>{r.notes}</dd></div>}
        {r.source && (
          <div><dt>Nguồn</dt><dd>{r.source.url
            ? <a href={r.source.url} target="_blank" rel="noopener noreferrer">{r.source.text}</a>
            : r.source.text}</dd></div>
        )}
      </dl>
      {admin && (
        <div className="code-admin">
          {m ? (
            <>
              <button type="button" className="btn" disabled={busy} onClick={() => setEditing(true)}>Sửa</button>
              <button type="button" className="btn" disabled={busy} onClick={() => void act(() => updateManual(m.id, { expired: !m.expired }, admin))}>
                {m.expired ? 'Bỏ báo hết hạn' : 'Báo hết hạn'}
              </button>
              <button type="button" className="btn danger" disabled={busy}
                onClick={() => { if (window.confirm(`Xoá code ${m.code}?`)) void act(() => deleteManual(m.id, admin)); }}>Xoá</button>
            </>
          ) : !r.notACode && (
            <button type="button" className="btn" disabled={busy} onClick={() => void act(() => Promise.all(r.codes.map((c) => setWikiHidden(c, !r.wikiHidden, admin))))}>
              {r.wikiHidden ? 'Hiện lại' : 'Ẩn'}
            </button>
          )}
          {error && <p className="sync-error" role="alert">{error}</p>}
        </div>
      )}
    </article>
  );
}

function CodeForm({ initial, submitLabel, onSubmit, onCancel }: {
  initial?: ManualCode; submitLabel: string; onSubmit: (v: ManualInput) => Promise<void>; onCancel?: () => void;
}) {
  const [v, setV] = useState<ManualInput>(() => ({
    code: initial?.code ?? '', rewards: initial?.rewards ?? '', server: initial?.server ?? '', expires: initial?.expires ?? '',
    source: initial?.source ?? '', notes: initial?.notes ?? '', unverified: initial?.unverified ?? true,
  }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (k: keyof ManualInput) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setV({ ...v, [k]: e.target.type === 'checkbox' ? (e.target as HTMLInputElement).checked : e.target.value });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await onSubmit({ ...v, code: v.code.trim(), expires: v.expires || null });
      if (!initial) setV({ code: '', rewards: '', server: '', expires: '', source: '', notes: '', unverified: true });
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  };
  return (
    <form className="code-form" onSubmit={(e) => void submit(e)}>
      <div className="fb-row">
        <label className="fb-field">Code <input value={v.code} onChange={set('code')} required maxLength={40} autoComplete="off" spellCheck={false} /></label>
        <label className="fb-field">Hạn (không bắt buộc) <input type="date" value={v.expires ?? ''} onChange={set('expires')} /></label>
      </div>
      <label className="fb-field">Quà <input value={v.rewards ?? ''} onChange={set('rewards')} maxLength={300} placeholder="Lucasprout*60; Mora*10000" /></label>
      <div className="fb-row">
        <label className="fb-field">Máy chủ
          <select value={v.server} onChange={set('server')}>
            {SERVER_OPTIONS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </select>
        </label>
        <label className="fb-field">Nguồn <input value={v.source ?? ''} onChange={set('source')} maxLength={300} placeholder="Tên trang hoặc link" /></label>
      </div>
      <label className="fb-field">Ghi chú <input value={v.notes ?? ''} onChange={set('notes')} maxLength={500} /></label>
      <label className="code-check"><input type="checkbox" checked={v.unverified} onChange={set('unverified')} /> Chưa xác thực</label>
      <div className="fb-actions">
        <button type="submit" className="btn primary" disabled={busy || !v.code.trim()}>{submitLabel}</button>
        {onCancel && <button type="button" className="link-btn" onClick={onCancel}>Huỷ</button>}
      </div>
      {error && <p className="sync-error" role="alert">{error}</p>}
    </form>
  );
}

/** Code chưa hết hạn: hạn gần nhất lên trước (chưa rõ hạn để cuối); code hết hạn: hết gần đây nhất lên trước. */
export function splitCodes<T extends CodeRow & { manual?: ManualCode }>(list: T[], now: number): { active: T[]; expired: T[] } {
  const t = (r: T) => (r.expires ? Date.parse(r.expires) : Infinity);
  const active = list.filter((r) => !isExpired(r, now)).sort((a, b) => t(a) - t(b));
  const expired = list.filter((r) => isExpired(r, now)).sort((a, b) => t(b) - t(a));
  return { active, expired };
}

export function Codes() {
  const { data, error } = useJson<CodeData>('codes.json');
  const { manual, reload } = useManual();
  const [admin, setAdmin] = useState<string | null>(getAdminKey);
  const resolver = useResolver();
  const now = useNow();
  if (error) return <ErrorBox error={error} />;
  if (!data) return <Loading />;
  const { active, expired } = splitCodes(mergeCodes(data.list, manual ?? null, !!admin), now);
  const card = (r: ShownCode) => <CodeCard key={r.key} r={r} now={now} resolver={resolver} admin={admin} onChanged={() => void reload()} />;
  return (
    <div>
      <div className="page-head">
        <Img file={CODE_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Code game</h1>
          <p className="muted">Nhập code trong game: <b>Settings ➤ Account ➤ Redemption Code</b>. Bấm <b>Chép</b> để chép code.</p>
        </div>
      </div>

      {admin && (
        <section className="panel code-add">
          <h2>Thêm code ghi tay</h2>
          <CodeForm submitLabel="Thêm" onSubmit={async (v) => { await addManual(v, admin); await reload(); }} />
        </section>
      )}

      <section className="code-group">
        <h2>Còn dùng được <span className="muted small">({active.length})</span></h2>
        {active.length === 0
          ? <StateBox>Chưa có code nào còn hạn.</StateBox>
          : <div className="code-grid">{active.map(card)}</div>}
      </section>

      {expired.length > 0 && (
        <section className="code-group">
          <h2>Đã hết hạn <span className="muted small">({expired.length})</span></h2>
          <div className="code-grid">{expired.map(card)}</div>
        </section>
      )}

      {manual === null && <p className="sync-error small">Không tải được code ghi tay.</p>}
      <p className="muted small">
        Theo <a href={data.page} target="_blank" rel="noopener noreferrer">The Petit Planet Wiki</a>, web kiểm tra code mới mỗi giờ.
        Hạn tính theo giờ UTC. Code có thể hết lượt dùng sớm hơn hạn ghi. Code có nhãn "Chưa xác thực" là code ghi tay, chưa kiểm tra được.
      </p>
      <AdminBox admin={admin} onChange={setAdmin} what="thêm / sửa / xoá code ghi tay, ẩn code wiki" />
    </div>
  );
}

/** Ô "Code đang dùng được" ở Trang chủ — không có code còn hạn thì không hiện gì. */
export function HomeCodes() {
  const { data } = useJson<CodeData>('codes.json');
  const { manual } = useManual();
  const resolver = useResolver();
  const now = useNow();
  if (!data) return null;
  const { active } = splitCodes(mergeCodes(data.list, manual ?? null, false), now);
  if (!active.length) return null;
  return (
    <section className="panel home-codes">
      <div className="panel-head">
        <h2>Code đang dùng được</h2>
        <a href={href(CODE_SECTION.id)}>Xem tất cả →</a>
      </div>
      <ul className="home-code-list">
        {active.map((r) => (
          <li key={r.key}>
            <div className="code-values"><CodeValue r={r} expired={false} /></div>
            {r.manual?.unverified && UNVERIFIED}
            {r.rewards.length > 0 && <Rewards rewards={r.rewards} resolver={resolver} size={32} />}
            <span className="muted small">{expiryLabel(r, now)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
