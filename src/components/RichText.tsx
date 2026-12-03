import type { ReactNode } from 'react';
import type { Resolver } from '../lib/links';

/**
 * Chữ viết tay của mục Mẹo / Hỏi đáp: xuống dòng = đoạn mới, **đậm**,
 * [[Tên]] / [[Tên|chữ hiện]] → liên kết tới món hoặc trang trên web, [[#/muc|chữ]] → liên kết tới một mục.
 */
export function RichText({ text, resolver }: { text: string; resolver: Resolver }) {
  return <>{text.split('\n').filter((p) => p.trim()).map((p, i) => <p key={i}>{inline(p, resolver)}</p>)}</>;
}

/** Một dòng chữ (không chia đoạn) — dùng cho ô bảng. */
export function RichInline({ text, resolver }: { text: string; resolver: Resolver }) {
  return <>{inline(text, resolver)}</>;
}

function inline(s: string, resolver: Resolver): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\*\*(.+?)\*\*/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    if (m.index > last) out.push(s.slice(last, m.index));
    const k = out.length;
    if (m[3] != null) out.push(<b key={k}>{m[3]}</b>);
    else {
      const target = m[1].trim();
      const label = (m[2] ?? m[1]).trim();
      const to = target.startsWith('#/') ? target : resolver.resolve(target);
      out.push(to ? <a key={k} href={to}>{label}</a> : label);
    }
    last = re.lastIndex;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Chữ thuần (bỏ dấu ** và [[ ]]) — dùng để lọc / tìm. */
export function plainText(s: string): string {
  return s.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, a, b) => `${b ?? a} ${a}`).replace(/\*\*/g, '');
}
