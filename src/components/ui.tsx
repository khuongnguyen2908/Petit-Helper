import { useState, type ReactNode } from 'react';
import { imageCandidates, qualityTone, wikiUrl } from '../lib/data';
import { toggleCollected, useCollected, keyOf } from '../lib/collected';
import type { Resolver } from '../lib/links';

/**
 * Ảnh từ máy chủ ảnh của wiki; wiki không có ảnh / tải lỗi thì hiện ô chữ cái đầu,
 * hoặc ảnh Gardevoir "…" nếu `missing="gardevoir"` (ô món, danh sách, bảng chi tiết món).
 */
export function Img({ file, size, alt, className, missing = 'letter', eager = false }: { file?: string; size: number; alt: string; className?: string; missing?: 'letter' | 'gardevoir'; eager?: boolean }) {
  // Thử lần lượt các cỡ ảnh (xem imageCandidates); hết cách thì hiện ô thay thế
  const [tried, setTried] = useState({ file, step: 0 });
  const step = tried.file === file ? tried.step : 0;
  const src = imageCandidates(file, size)[step];
  if (!src) {
    if (missing === 'gardevoir') {
      return <img className={`img-missing ${className ?? ''}`} src="./anh/gardevoir-cho.webp" alt={alt} title="Wiki chưa có ảnh" width={96} height={96} />;
    }
    return <span className={`img-fallback ${className ?? ''}`} aria-hidden="true">{alt.slice(0, 1)}</span>;
  }
  return (
    <img
      key={src}
      className={className}
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setTried({ file, step: step + 1 })}
    />
  );
}

export function QualityPill({ q, label }: { q: unknown; label?: string }) {
  if (!q) return null;
  return <span className={`pill q-${qualityTone(q)}`}>{label ?? String(q)}</span>;
}

export function CollectButton({ section, name, compact }: { section: string; name: string; compact?: boolean }) {
  const has = useCollected().has(keyOf(section, name));
  return (
    <button
      type="button"
      className={`collect ${has ? 'on' : ''} ${compact ? 'compact' : ''}`}
      aria-pressed={has}
      title={has ? 'Bỏ đánh dấu đã có' : 'Đánh dấu đã có'}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleCollected(section, name); }}
    >
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg>
      {!compact && <span>{has ? 'Đã có' : 'Chưa có'}</span>}
    </button>
  );
}

/** Một danh sách tên, tên nào web có trang thì thành liên kết. */
export function LinkedList({ values, resolver, label = (v) => v }: { values: string[]; resolver: Resolver; label?: (v: string) => string }) {
  return (
    <>
      {values.map((v, i) => {
        const to = resolver.resolve(v);
        return (
          <span key={v + i}>
            {i > 0 && ', '}
            {to ? <a href={to}>{label(v)}</a> : label(v)}
          </span>
        );
      })}
    </>
  );
}

export function WikiLink({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <a className="wiki-link" href={wikiUrl(title)} target="_blank" rel="noopener noreferrer">
      {children ?? 'Xem trên wiki'}
      <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4h8v8M16 4l-9 9M4 8v8h8" /></svg>
    </a>
  );
}

/**
 * Ô trạng thái có ảnh Gardevoir (bong bóng "…"): đang tải (ba chấm nhún), lỗi, hoặc không có gì để hiện.
 * Ảnh: public/anh/gardevoir-cho.webp (có chấm), gardevoir-cho-trong.webp (bỏ chấm — chấm vẽ bằng CSS để nhún).
 */
export function StateBox({ kind = 'empty', children }: { kind?: 'loading' | 'error' | 'empty'; children: ReactNode }) {
  const loading = kind === 'loading';
  return (
    <div className={`state state-art${kind === 'error' ? ' error' : ''}`} role={loading ? 'status' : kind === 'error' ? 'alert' : undefined}>
      <span className={`state-pic${loading ? ' is-loading' : ''}`} aria-hidden="true">
        <img src={`./anh/${loading ? 'gardevoir-cho-trong' : 'gardevoir-cho'}.webp`} alt="" width={96} height={96} />
        {loading && <><i /><i /><i /></>}
      </span>
      <div>{children}</div>
    </div>
  );
}

export function Loading({ text = 'Đang tải dữ liệu…' }: { text?: string }) {
  return <StateBox kind="loading">{text}</StateBox>;
}

export function ErrorBox({ error }: { error: string }) {
  return <StateBox kind="error">Không tải được dữ liệu: {error}. Thử tải lại trang.</StateBox>;
}
