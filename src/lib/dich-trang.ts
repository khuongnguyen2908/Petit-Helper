/**
 * Dịch trang wiki (Hướng dẫn…) theo đoạn, từ điển public/dich/vi-trang.json: { "đoạn tiếng Anh": "bản dịch" }.
 *
 * Một "đoạn" = khối chữ nhỏ nhất (p, li, td, th, h2–h6, dt, dd, caption, figcaption, div không chứa khối con).
 * Khoá của đoạn: chữ trong khối, gộp khoảng trắng; mỗi liên kết thành ⟦chữ của liên kết⟧, mỗi ảnh (ngoài liên kết) thành ⟦⟧.
 * Bản dịch giữ đúng các ⟦…⟧ (có thể đổi thứ tự) → web đặt lại đúng liên kết / ảnh gốc vào chỗ đó.
 * Bản dịch "" = cố ý giữ tiếng Anh. Không khớp được ⟦…⟧ thì giữ tiếng Anh.
 *
 * scripts/doan-trang.mjs tách đoạn y hệt (cho `npm run chua-dich`) — sửa quy tắc ở đây thì sửa cả bên đó.
 */

export const LEAF_TAGS = new Set(['P', 'LI', 'TD', 'TH', 'H2', 'H3', 'H4', 'H5', 'H6', 'DT', 'DD', 'CAPTION', 'FIGCAPTION', 'DIV']);
const CONTAINER_TAGS = new Set([...LEAF_TAGS, 'UL', 'OL', 'DL', 'TABLE']);

const norm = (s: string) => s.replace(/\s+/g, ' ').trim();

function isLeaf(el: Element): boolean {
  if (!LEAF_TAGS.has(el.tagName)) return false;
  for (const d of el.querySelectorAll('*')) if (CONTAINER_TAGS.has(d.tagName)) return false;
  return true;
}

/** Khoá + danh sách liên kết / ảnh theo thứ tự xuất hiện. */
function leafKey(el: Element): { key: string; slots: Element[] } {
  const slots: Element[] = [];
  const walk = (n: Node): string => {
    if (n.nodeType === Node.TEXT_NODE) return n.textContent ?? '';
    if (n.nodeType !== Node.ELEMENT_NODE) return '';
    const e = n as Element;
    if (e.tagName === 'A') { slots.push(e); return `⟦${norm(e.textContent ?? '')}⟧`; }
    if (e.tagName === 'IMG') { slots.push(e); return '⟦⟧'; }
    if (e.tagName === 'BR') return ' ';
    return [...e.childNodes].map(walk).join('');
  };
  const key = norm([...el.childNodes].map(walk).join(''));
  return { key, slots };
}

/** Mọi khoá đoạn của một cây đã làm sạch (dùng để kiểm, so với script). */
export function leafKeys(root: Element): string[] {
  return [...root.querySelectorAll('*')].filter(isLeaf).map((el) => leafKey(el).key).filter((k) => /[a-z]/i.test(k.replace(/⟦[^⟧]*⟧/g, '')));
}

/** Thay chữ các đoạn có trong từ điển; trả về số đoạn đã dịch. */
export function applyPageDict(root: Element, dict: Record<string, string>): number {
  let done = 0;
  for (const el of [...root.querySelectorAll('*')].filter(isLeaf)) {
    const { key, slots } = leafKey(el);
    const vi = dict[key];
    if (!vi) continue;
    const doc = el.ownerDocument;
    const used = new Set<Element>();
    const out: Node[] = [];
    let ok = true;
    vi.split(/(⟦[^⟧]*⟧)/).forEach((part) => {
      const m = /^⟦([^⟧]*)⟧$/.exec(part);
      if (!m) { if (part) out.push(doc.createTextNode(part)); return; }
      const want = norm(m[1]);
      const slot = slots.find((s) => !used.has(s) && norm(s.textContent ?? '') === want);
      if (!slot) { ok = false; return; }
      used.add(slot);
      out.push(slot);
    });
    if (!ok || used.size !== slots.length) continue;
    el.replaceChildren(...out);
    done++;
  }
  return done;
}
