import { useCallback, useEffect, useState } from 'react';
import { FEEDBACK_SECTION, NEIGHBOR_SECTION, sectionById } from '../sections';
import { href, go } from '../lib/router';
import { Img, StateBox } from '../components/ui';
import {
  KINDS, MAX_NAME, MAX_TEXT, kindLabel, timeAgo, getAdminKey, setAdminKey, getSavedName, saveName,
  listFeedback, sendFeedback, checkAdmin, updateFeedback, type FeedbackItem, type Kind,
} from '../lib/gop-y';

/** "noi-that/Floradise Arch" → link tới món đó trong web (null nếu mục lạ). */
function aboutLink(about: string | null): { to: string; name: string } | null {
  if (!about) return null;
  const i = about.indexOf('/');
  const id = about.slice(0, i);
  const name = about.slice(i + 1);
  if (i < 1 || !name || !(sectionById(id) || id === NEIGHBOR_SECTION.id)) return null;
  return { to: href(id, name), name };
}

export function Feedback({ query }: { query: URLSearchParams }) {
  const [admin, setAdmin] = useState<string | null>(getAdminKey);
  const [items, setItems] = useState<FeedbackItem[] | null>(null);
  const [more, setMore] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);

  const load = useCallback(async (key: string | null) => {
    setLoadError('');
    try {
      const r = await listFeedback(null, key);
      setItems(r.items);
      setMore(r.more);
    } catch (e) {
      setLoadError((e as Error).message);
    }
  }, []);
  useEffect(() => { void load(admin); }, [admin, load]);

  const loadMore = async () => {
    if (!items?.length) return;
    setLoadingMore(true);
    try {
      const r = await listFeedback(items[items.length - 1].id, admin);
      setItems([...items, ...r.items]);
      setMore(r.more);
    } catch (e) {
      setLoadError((e as Error).message);
    }
    setLoadingMore(false);
  };

  const replaceItem = (it: FeedbackItem) => setItems((list) => list?.map((x) => (x.id === it.id ? it : x)) ?? null);

  return (
    <div className="feedback-page">
      <div className="page-head">
        <Img file={FEEDBACK_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Góp ý</h1>
          <p className="muted">Góp ý, báo lỗi hoặc báo dữ liệu sai cho Petit Helper. Mọi người đều đọc được các góp ý bên dưới.</p>
        </div>
      </div>

      <FeedbackForm query={query} onSent={(it) => setItems((list) => [it, ...(list ?? [])])} />

      <section className="feedback-list" aria-label="Các góp ý">
        <h2>Góp ý đã gửi</h2>
        {loadError && (items
          ? <p className="sync-error" role="alert">{loadError}</p>
          : <StateBox kind="error">{loadError} <button type="button" className="link-btn" onClick={() => void load(admin)}>Thử lại</button></StateBox>)}
        {!items && !loadError && <StateBox kind="loading">Đang tải góp ý…</StateBox>}
        {items && items.length === 0 && <StateBox>Chưa có góp ý nào. Bạn là người đầu tiên!</StateBox>}
        {items && items.length > 0 && (
          <ul className="fb-items">
            {items.map((it) => <FeedbackCard key={it.id} it={it} admin={admin} onChange={replaceItem} />)}
          </ul>
        )}
        {more && <div className="sentinel"><button type="button" className="btn" disabled={loadingMore} onClick={() => void loadMore()}>Xem thêm</button></div>}
      </section>

      <AdminBox admin={admin} onChange={setAdmin} />
    </div>
  );
}

function FeedbackForm({ query, onSent }: { query: URLSearchParams; onSent: (it: FeedbackItem) => void }) {
  const qKind = query.get('loai');
  const qAbout = query.get('mon');
  const [name, setName] = useState(getSavedName);
  const [kind, setKind] = useState<Kind>(KINDS.some((k) => k.id === qKind) ? (qKind as Kind) : 'gop-y');
  const [body, setBody] = useState('');
  const [about, setAbout] = useState<string | null>(qAbout);
  const [web, setWeb] = useState(''); // ô bẫy bot, người thật không thấy
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  // Bấm "Báo dữ liệu sai" ở món khác khi đang ở trang này → cập nhật ô món + loại
  useEffect(() => {
    if (qAbout) { setAbout(qAbout); setKind('du-lieu'); setDone(false); }
  }, [qAbout]);

  const link = aboutLink(about);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (!n) { setError(`Bạn chưa điền tên (tối đa ${MAX_NAME} chữ).`); return; }
    if (!body.trim()) { setError('Bạn chưa viết nội dung.'); return; }
    setBusy(true);
    setError('');
    try {
      const r = await sendFeedback({ name: n, kind, body, about: link ? about : null, web });
      saveName(n);
      if (r.item) onSent(r.item);
      setBody('');
      setAbout(null);
      setDone(true);
      if (qAbout || qKind) go(href(FEEDBACK_SECTION.id), true);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  };

  return (
    <form className="panel fb-form" onSubmit={(e) => void submit(e)}>
      <p className="fb-warn">Tên và nội dung sẽ hiện công khai. Đừng ghi email, số điện thoại hay mã đồng bộ.</p>
      <div className="fb-row">
        <label className="fb-field">
          <span>Tên của bạn</span>
          <input value={name} onChange={(e) => { setName(e.target.value); setDone(false); }} maxLength={MAX_NAME} autoComplete="nickname" required />
        </label>
        <label className="fb-field">
          <span>Loại</span>
          <select value={kind} onChange={(e) => setKind(e.target.value as Kind)}>
            {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </label>
      </div>
      {link && (
        <p className="fb-about">
          Về: <a href={link.to}>{link.name}</a>{' '}
          <button type="button" className="close-btn small-x" aria-label="Bỏ món này" onClick={() => setAbout(null)}>×</button>
        </p>
      )}
      <label className="fb-field">
        <span>Nội dung</span>
        <textarea value={body} onChange={(e) => { setBody(e.target.value); setDone(false); }} maxLength={MAX_TEXT} rows={5} required
          placeholder={kind === 'du-lieu' ? 'Sai chỗ nào, đúng phải là gì?' : 'Bạn muốn góp ý điều gì?'} />
        <small className="fb-count">{body.length}/{MAX_TEXT}</small>
      </label>
      <label className="fb-hp" aria-hidden="true">
        Đừng điền ô này <input value={web} onChange={(e) => setWeb(e.target.value)} tabIndex={-1} autoComplete="off" />
      </label>
      <div className="fb-actions">
        <button type="submit" className="btn primary" disabled={busy}>{busy ? 'Đang gửi…' : 'Gửi góp ý'}</button>
        {done && <span className="fb-ok" role="status">Đã gửi, cảm ơn bạn!</span>}
      </div>
      {done && <img className="fb-thanks" src="./anh/gardevoir-even-faster.webp" alt="" aria-hidden="true" width={160} height={158} />}
      {error && <p className="sync-error" role="alert">{error}</p>}
    </form>
  );
}

function FeedbackCard({ it, admin, onChange }: { it: FeedbackItem; admin: string | null; onChange: (it: FeedbackItem) => void }) {
  const [editing, setEditing] = useState(false);
  const [reply, setReply] = useState(it.reply ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const link = aboutLink(it.about);

  const patch = async (p: { hidden?: boolean; reply?: string | null }) => {
    if (!admin) return;
    setBusy(true);
    setError('');
    try {
      const r = await updateFeedback(it.id, p, admin);
      onChange(r.item);
      setEditing(false);
      setReply(r.item.reply ?? '');
    } catch (e) {
      setError((e as Error).message);
    }
    setBusy(false);
  };

  return (
    <li className={`fb-item ${it.hidden ? 'is-hidden' : ''}`}>
      <div className="fb-head">
        <b className="fb-name">{it.name}</b>
        <span className={`pill fb-kind k-${it.kind}`}>{kindLabel(it.kind)}</span>
        <time className="muted small" dateTime={new Date(it.createdAt).toISOString()} title={new Date(it.createdAt).toLocaleString('vi-VN')}>{timeAgo(it.createdAt)}</time>
        {it.hidden && <span className="pill">Đã ẩn</span>}
      </div>
      {link && <p className="fb-about small">Về: <a href={link.to}>{link.name}</a></p>}
      <p className="fb-body">{it.body}</p>
      {it.reply && !editing && (
        <div className="fb-reply">
          <div className="fb-head"><span className="pill fb-owner">Người làm web</span>{it.replyAt && <span className="muted small">{timeAgo(it.replyAt)}</span>}</div>
          <p className="fb-body">{it.reply}</p>
        </div>
      )}
      {admin && (
        <div className="fb-admin">
          {editing ? (
            <>
              <textarea value={reply} onChange={(e) => setReply(e.target.value)} maxLength={MAX_TEXT} rows={3} aria-label="Trả lời" autoFocus />
              <div className="fb-actions">
                <button type="button" className="btn primary" disabled={busy || !reply.trim()} onClick={() => void patch({ reply })}>Lưu trả lời</button>
                <button type="button" className="link-btn" onClick={() => { setEditing(false); setReply(it.reply ?? ''); }}>Huỷ</button>
                {it.reply && <button type="button" className="link-btn danger" disabled={busy} onClick={() => void patch({ reply: null })}>Xoá trả lời</button>}
              </div>
            </>
          ) : (
            <div className="fb-actions">
              <button type="button" className="btn" disabled={busy} onClick={() => setEditing(true)}>{it.reply ? 'Sửa trả lời' : 'Trả lời'}</button>
              <button type="button" className="btn" disabled={busy} onClick={() => void patch({ hidden: !it.hidden })}>{it.hidden ? 'Hiện lại' : 'Ẩn'}</button>
            </div>
          )}
          {error && <p className="sync-error" role="alert">{error}</p>}
        </div>
      )}
    </li>
  );
}

/** Nút "Quản lý" + ô mật khẩu (dùng chung cho Góp ý và Code game). what: quản lý làm được gì ở trang này. */
export function AdminBox({ admin, onChange, what = 'ẩn / trả lời góp ý' }: { admin: string | null; onChange: (k: string | null) => void; what?: string }) {
  const [open, setOpen] = useState(false);
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (admin) {
    return (
      <p className="fb-admin-bar muted small">
        Đang ở chế độ quản lý (có thể {what}).{' '}
        <button type="button" className="link-btn" onClick={() => { setAdminKey(null); onChange(null); }}>Thoát quản lý</button>
      </p>
    );
  }
  if (!open) {
    return <p className="fb-admin-bar small"><button type="button" className="link-btn muted" onClick={() => setOpen(true)}>Quản lý</button></p>;
  }
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await checkAdmin(key);
      setAdminKey(key);
      onChange(key);
      setKey('');
      setOpen(false);
    } catch (err) {
      setError((err as Error).message);
    }
    setBusy(false);
  };
  return (
    <form className="panel fb-admin-form" onSubmit={(e) => void submit(e)}>
      <p className="small muted">Chỉ dành cho người làm web.</p>
      <div className="fb-actions">
        <input type="password" value={key} onChange={(e) => setKey(e.target.value)} placeholder="Mật khẩu quản lý" aria-label="Mật khẩu quản lý" autoComplete="current-password" />
        <button type="submit" className="btn primary" disabled={busy || !key}>Vào</button>
        <button type="button" className="link-btn" onClick={() => setOpen(false)}>Huỷ</button>
      </div>
      {error && <p className="sync-error" role="alert">{error}</p>}
    </form>
  );
}
