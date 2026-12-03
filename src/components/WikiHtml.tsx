import { useMemo } from 'react';
import { WIKI } from '../lib/data';
import type { Resolver } from '../lib/links';
import { usePageDict } from '../lib/lang';
import { applyPageDict, leafKeys } from '../lib/dich-trang';

// Chỉ giữ thẻ / thuộc tính an toàn; bỏ toàn bộ class / style của wiki để hiển thị theo giao diện mới.
const ALLOWED = new Set(['P', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'TABLE', 'THEAD', 'TBODY', 'TFOOT', 'TR', 'TH', 'TD',
  'CAPTION', 'A', 'IMG', 'B', 'STRONG', 'I', 'EM', 'BR', 'HR', 'SMALL', 'SUP', 'SUB', 'DL', 'DT', 'DD', 'BLOCKQUOTE', 'FIGURE',
  'FIGCAPTION', 'CODE', 'PRE', 'S', 'U', 'DIV', 'SPAN']);
const DROP = 'script,style,link,meta,noscript,.mw-editsection,.navbox,.noprint,#toc,.toc,.mw-empty-elt,.reference,.references,' +
  '.mw-references-wrap,.citation-needed,.cite-template,.metadata,.ambox,.stub,.mw-collapsible-toggle,.portable-infobox-toggle,input,button,iframe,audio,video,' +
  '.mbox,.custom-tabs,.druid-main-images-labels,.druid-main-images-file:not(.focused),.mw-broken-media';
const KEEP_ATTR: Record<string, string[]> = { A: ['href', 'title'], IMG: ['src', 'alt', 'width', 'height'], TD: ['colspan', 'rowspan'], TH: ['colspan', 'rowspan'] };

function titleFromHref(h: string): string | null {
  try {
    const u = new URL(h, WIKI);
    if (u.origin !== WIKI) return null;
    const t = u.searchParams.get('title') ?? decodeURIComponent(u.pathname.replace(/^\//, ''));
    if (!t || /^(Special|File|Category|Template|User|Help|Media|Bucket|Module)( talk)?:/i.test(t)) return null;
    return t.replace(/_/g, ' ');
  } catch {
    return null;
  }
}

function clean(html: string, resolver: Resolver, hideInfobox: boolean, dict?: Record<string, string> | null): string {
  return cleanRoot(html, resolver, hideInfobox, dict).innerHTML;
}

/** Khoá các đoạn chữ của một trang (giống lúc dịch) — để kiểm cách tách đoạn khớp scripts/doan-trang.mjs. */
export function pageSegments(html: string, hideInfobox = false): string[] {
  const none: Resolver = { ready: true, entries: [], resolve: () => null, entry: () => undefined };
  return leafKeys(cleanRoot(html, none, hideInfobox, null));
}

function cleanRoot(html: string, resolver: Resolver, hideInfobox: boolean, dict?: Record<string, string> | null): HTMLElement {
  const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html');
  const root = doc.getElementById('root')!;
  root.querySelectorAll(DROP + (hideInfobox ? ',.druid-infobox,.infobox' : '')).forEach((n) => n.remove());
  // Bỏ chú thích HTML
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_COMMENT);
  const comments: Node[] = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  comments.forEach((c) => c.parentNode?.removeChild(c));

  // Duyệt từ trong ra ngoài để gỡ thẻ không cho phép mà vẫn giữ chữ bên trong
  const all = [...root.querySelectorAll('*')].reverse();
  for (const el of all) {
    if (!ALLOWED.has(el.tagName)) {
      el.replaceWith(...el.childNodes);
      continue;
    }
    const keep = KEEP_ATTR[el.tagName] ?? [];
    const isInfobox = el.classList.contains('druid-infobox') || el.classList.contains('infobox');
    const isRow = el.classList.contains('druid-row');
    const isLabel = el.classList.contains('druid-label');
    if (el.tagName === 'IMG') {
      const lazy = el.getAttribute('data-src');
      if (lazy) el.setAttribute('src', lazy);
    }
    for (const a of [...el.attributes]) if (!keep.includes(a.name)) el.removeAttribute(a.name);
    if (isInfobox) el.setAttribute('data-infobox', '');
    if (isRow) el.setAttribute('data-row', '');
    if (isLabel) el.setAttribute('data-label', '');
    if (el.tagName === 'IMG') {
      const src = el.getAttribute('src') ?? '';
      if (!/^https?:\/\//.test(src)) el.setAttribute('src', new URL(src, WIKI).href);
      el.setAttribute('loading', 'lazy');
      if (!/^https:\/\/(cdn\.)?petitplanet\.wiki\//.test(el.getAttribute('src')!)) el.remove();
    }
    if (el.tagName === 'A') {
      const h = el.getAttribute('href') ?? '';
      // Liên kết nội bộ trong trang, hoặc trang chưa có trên wiki (liên kết đỏ): chỉ giữ chữ
      if (h.startsWith('#') || h.includes('redlink=1')) { el.replaceWith(...el.childNodes); continue; }
      const t = titleFromHref(h);
      const local = t ? resolver.resolve(t) : null;
      if (local) {
        el.setAttribute('href', local);
      } else if (/^https?:\/\//.test(h) || h.startsWith('/')) {
        const abs = new URL(h, WIKI).href;
        if (!/^https?:/.test(abs)) { el.replaceWith(...el.childNodes); continue; }
        el.setAttribute('href', abs);
        el.setAttribute('target', '_blank');
        el.setAttribute('rel', 'noopener noreferrer');
        // Ảnh bọc trong liên kết tới trang File: thì bỏ liên kết, giữ ảnh
        if (/\/File:/.test(abs) && el.querySelector('img')) { el.replaceWith(...el.childNodes); continue; }
      } else {
        el.replaceWith(...el.childNodes);
      }
    }
  }
  // Bỏ khối rỗng còn sót
  root.querySelectorAll('p, div, span, li').forEach((el) => {
    if (!el.textContent?.trim() && !el.querySelector('img')) el.remove();
  });
  // Chế độ VI: thay đoạn có trong từ điển vi-trang.json (giữ liên kết / ảnh gốc)
  if (dict) applyPageDict(root, dict);
  // Bảng rộng: bọc khung cuộn ngang
  root.querySelectorAll('table').forEach((t) => {
    const wrap = doc.createElement('div');
    wrap.setAttribute('data-table', '');
    t.replaceWith(wrap);
    wrap.appendChild(t);
  });
  return root;
}

/** hideInfobox: bỏ khung thông tin của wiki khi web đã tự hiện các thông tin đó (vd trang hàng xóm). */
export function WikiHtml({ html, resolver, hideInfobox = false }: { html: string; resolver: Resolver; hideInfobox?: boolean }) {
  const dict = usePageDict();
  const safe = useMemo(() => (resolver.ready ? clean(html, resolver, hideInfobox, dict) : ''), [html, resolver, hideInfobox, dict]);
  return <div className="wiki-content" dangerouslySetInnerHTML={{ __html: safe }} />;
}
