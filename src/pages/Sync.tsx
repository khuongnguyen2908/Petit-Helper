import { useState } from 'react';
import { useCollected } from '../lib/collected';
import { useSync, createCode, linkCode, unlink, pull, formatCode, syncReady } from '../lib/dong-bo';
import { SYNC_SECTION } from '../sections';
import { Img, StateBox } from '../components/ui';

export function Sync() {
  const st = useSync();
  const have = useCollected().size;
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirmOff, setConfirmOff] = useState(false);
  const busy = st.status === 'saving';

  const copy = async () => {
    if (!st.code) return;
    try { await navigator.clipboard.writeText(formatCode(st.code)); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* trình duyệt chặn */ }
  };

  return (
    <div className="sync-page">
      <div className="page-head">
        <Img file={SYNC_SECTION.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>Đồng bộ "Đã có"</h1>
          <p className="muted">Dùng chung danh sách đồ đã có giữa điện thoại, máy tính… bằng một mã bí mật. Không cần tài khoản.</p>
        </div>
      </div>

      {!syncReady ? (
        <StateBox>Tính năng đồng bộ chưa bật. Danh sách "Đã có" hiện chỉ lưu trên trình duyệt này.</StateBox>
      ) : st.code ? (
        <section className="panel sync-box">
          <h2>Máy này đang đồng bộ</h2>
          <p>Mã đồng bộ của bạn:</p>
          <div className="sync-code">
            <code>{formatCode(st.code)}</code>
            <button type="button" className="btn" onClick={copy}>{copied ? 'Đã chép' : 'Chép mã'}</button>
          </div>
          <p className="sync-status" role="status">
            {st.status === 'saving' ? 'Đang lưu…'
              : st.status === 'ok' ? `Đã lưu lên mạng · ${have} món · ${new Date(st.at ?? Date.now()).toLocaleString('vi-VN')}`
              : st.status === 'error' ? st.message
              : 'Đang kiểm tra…'}
          </p>
          <div className="sync-actions">
            <button type="button" className="btn" disabled={busy} onClick={() => void pull()}>Tải lại từ mạng</button>
            {!confirmOff ? (
              <button type="button" className="link-btn" onClick={() => setConfirmOff(true)}>Ngừng đồng bộ trên máy này</button>
            ) : (
              <span className="sync-confirm">
                Ngừng? Danh sách trên máy này vẫn giữ, chỉ không gửi lên nữa.{' '}
                <button type="button" className="btn" onClick={() => { unlink(); setConfirmOff(false); }}>Ngừng</button>{' '}
                <button type="button" className="link-btn" onClick={() => setConfirmOff(false)}>Thôi</button>
              </span>
            )}
          </div>
          <p className="muted small">Ở máy khác: mở trang này → <b>Nhập mã đã có</b> → dán mã trên. Hai máy sẽ dùng chung danh sách.</p>
        </section>
      ) : (
        <div className="sync-grid">
          <section className="panel sync-box">
            <h2>Lần đầu dùng</h2>
            <p>Tạo mã mới từ danh sách trên máy này ({have} món đã có).</p>
            <button type="button" className="btn primary" disabled={busy} onClick={() => void createCode()}>Tạo mã đồng bộ</button>
          </section>
          <section className="panel sync-box">
            <h2>Nhập mã đã có</h2>
            <p>Đã tạo mã ở máy khác? Nhập vào đây. Món đã đánh dấu ở cả hai máy sẽ được gộp lại.</p>
            <form className="sync-form" onSubmit={(e) => { e.preventDefault(); void linkCode(input).then((ok) => ok && setInput('')); }}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="ABCD-EFGH-2345"
                aria-label="Mã đồng bộ"
                autoComplete="off"
                spellCheck={false}
                maxLength={20}
              />
              <button type="submit" className="btn primary" disabled={busy || !input.trim()}>Dùng mã</button>
            </form>
          </section>
        </div>
      )}
      {/* Lỗi khi đang đồng bộ hiện ở dòng trạng thái; lỗi khi tạo / nhập mã hiện ở đây */}
      {st.message && !st.code && <p className="sync-error" role="alert">{st.message}</p>}

      <section className="panel">
        <h2>Cần biết</h2>
        <ul className="sync-notes">
          <li><b>Giữ kín mã.</b> Ai có mã là xem và sửa được danh sách "Đã có" của bạn (chỉ danh sách đó, không có gì khác).</li>
          <li><b>Mất mã là không lấy lại được</b> — web không có tài khoản hay email để khôi phục. Nên chép mã cất đi.</li>
          <li>Web chỉ gửi lên danh sách món đã có, không gửi tên, email hay thông tin nào khác. Máy chủ đặt trên Cloudflare.</li>
          <li>Mất mạng vẫn bấm Đã có được bình thường; có mạng lại web tự gửi lên.</li>
        </ul>
      </section>
    </div>
  );
}
