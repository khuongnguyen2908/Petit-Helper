import { useEffect, useState, type ReactNode } from 'react';
import { SECTIONS, BANNER_SECTION, NEIGHBOR_SECTION, GUIDE_SECTION, TIPS_SECTION, FAQ_SECTION, INFO_SECTION } from '../sections';
import { useJson, type Meta } from '../lib/data';
import { go } from '../lib/router';
import { useLang } from '../lib/lang';
import { Img } from './ui';

const NAV = [
  ...SECTIONS.map((s) => ({ id: s.id, label: s.label, icon: s.icon })),
  NEIGHBOR_SECTION,
  BANNER_SECTION,
  GUIDE_SECTION,
  TIPS_SECTION,
  FAQ_SECTION,
  INFO_SECTION,
];

export function Layout({ current, children }: { current: string; children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const { data: meta } = useJson<Meta>('meta.json');
  const [mascot, setMascot] = useMascot();
  useEffect(() => setMenu(false), [current]);

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#/" aria-label="Petit Helper — trang chủ">
            <Planet />
            <span>Petit <b>Helper</b></span>
          </a>
          <LangSwitch />
          <SearchBox />
          <button type="button" className="menu-btn" aria-expanded={menu} aria-label="Mở menu" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          </button>
        </div>
        <nav className={`nav ${menu ? 'open' : ''}`} aria-label="Các mục">
          <div className="nav-inner">
            <a href="#/" className={current === '' ? 'active' : ''}>Trang chủ</a>
            {NAV.map((n) => (
              <a key={n.id} href={`#/${n.id}`} className={current === n.id ? 'active' : ''}>
                <Img file={n.icon} size={64} alt="" className="nav-icon" />
                {n.label}
              </a>
            ))}
          </div>
        </nav>
      </header>
      <main className="main">{children}</main>
      {mascot && (
        <div className="mascot">
          <img src="./anh/gardevoir.webp" alt="" aria-hidden="true" width={178} height={221} />
          <button type="button" className="mascot-close" aria-label="Ẩn Gardevoir" title="Ẩn Gardevoir" onClick={() => setMascot(false)}>×</button>
        </div>
      )}
      <footer className="footer">
        <div className="footer-inner">
          <p>
            Dữ liệu từ <a href="https://petitplanet.wiki" target="_blank" rel="noopener noreferrer">The Petit Planet Wiki</a> (petitplanet.wiki),
            giấy phép <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-NC-SA 4.0</a>.
            Petit Helper là web phi thương mại do người hâm mộ làm, không liên quan tới HoYoverse.
            {' '}<a href={`#/${INFO_SECTION.id}`}>Thông tin về web</a>
          </p>
          <p className="muted">Phần dịch tiếng Việt của dữ liệu wiki do Petit Helper làm, dùng chung giấy phép trên. Bấm EN ở trên cùng để xem nguyên văn tiếng Anh.</p>
          {!mascot && <p className="muted"><button type="button" className="link-btn" onClick={() => setMascot(true)}>Hiện lại Gardevoir ở góc màn hình</button></p>}
          {meta && <p className="muted">Dữ liệu cập nhật lần cuối: {new Date(meta.dataUpdatedAt).toLocaleString('vi-VN')}</p>}
        </div>
      </footer>
    </div>
  );
}

/** Gardevoir ở góc phải dưới (ảnh người dùng chọn); bấm × để ẩn, lựa chọn lưu trong trình duyệt. */
const MASCOT_KEY = 'petit-helper-an-gardevoir';
function useMascot(): [boolean, (v: boolean) => void] {
  const [show, setShow] = useState(() => {
    try { return localStorage.getItem(MASCOT_KEY) !== '1'; } catch { return true; }
  });
  const set = (v: boolean) => {
    setShow(v);
    try { if (v) localStorage.removeItem(MASCOT_KEY); else localStorage.setItem(MASCOT_KEY, '1'); } catch { /* trình duyệt chặn lưu */ }
  };
  return [show, set];
}

/** Đổi ngôn ngữ chữ lấy từ wiki: VI = bản dịch, EN = nguyên văn wiki. */
function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="lang-switch" role="group" aria-label="Ngôn ngữ dữ liệu wiki">
      {(['vi', 'en'] as const).map((l) => (
        <button key={l} type="button" aria-pressed={lang === l} className={lang === l ? 'on' : ''} onClick={() => setLang(l)}
          title={l === 'vi' ? 'Dữ liệu wiki: tiếng Việt' : 'Dữ liệu wiki: nguyên văn tiếng Anh'}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function SearchBox() {
  const [q, setQ] = useState('');
  return (
    <form
      className="search"
      role="search"
      onSubmit={(e) => { e.preventDefault(); if (q.trim()) go(`#/tim?q=${encodeURIComponent(q.trim())}`); }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
      <input type="search" placeholder="Tìm sinh vật, nội thất, món ăn…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Tìm kiếm" />
    </form>
  );
}

export function Planet({ size = 30 }: { size?: number }) {
  return (
    <svg className="planet" width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="pg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd9a8" /><stop offset="1" stopColor="#ff9fb2" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="17" fill="url(#pg)" />
      <ellipse cx="32" cy="32" rx="29" ry="8.5" fill="none" stroke="#b9adff" strokeWidth="4" transform="rotate(-20 32 32)" />
      <circle cx="26" cy="27" r="3" fill="#fff" opacity=".7" />
    </svg>
  );
}
