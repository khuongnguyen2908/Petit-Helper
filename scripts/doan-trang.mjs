/**
 * Tách đoạn chữ của trang wiki (HTML trong public/data/pages/*.json) — y hệt src/lib/dich-trang.ts + làm sạch của
 * src/components/WikiHtml.tsx, để `npm run chua-dich` liệt kê đúng các đoạn web sẽ tìm trong từ điển vi-trang.json.
 * Sửa quy tắc bên web thì sửa cả ở đây. Kiểm khớp: mở web dev, so pageSegments() với segmentsOf() (xem GHI-CHU-LAM-TIEP.md).
 */

const WIKI = 'https://petitplanet.wiki';
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);
const RAW = new Set(['script', 'style']);
const DROP_TAGS = new Set(['script', 'style', 'link', 'meta', 'noscript', 'input', 'button', 'iframe', 'audio', 'video']);
const DROP_CLASSES = ['mw-editsection', 'navbox', 'noprint', 'toc', 'mw-empty-elt', 'reference', 'references', 'mw-references-wrap',
  'citation-needed', 'cite-template', 'metadata', 'ambox', 'stub', 'mw-collapsible-toggle', 'portable-infobox-toggle', 'mbox',
  'custom-tabs', 'druid-main-images-labels', 'mw-broken-media'];
const LEAF = new Set(['p', 'li', 'td', 'th', 'h2', 'h3', 'h4', 'h5', 'h6', 'dt', 'dd', 'caption', 'figcaption', 'div']);
const CONTAINER = new Set([...LEAF, 'ul', 'ol', 'dl', 'table']);

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—', hellip: '…', rsquo: '’',
  lsquo: '‘', ldquo: '“', rdquo: '”', times: '×', middot: '·', shy: '­', bull: '•', copy: '©', rarr: '→', larr: '←', deg: '°', star: '☆' };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
  if (e[0] === '#') return String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
  return NAMED[e.toLowerCase()] ?? m;
});
const norm = (s) => s.replace(/\s+/g, ' ').trim();

function parseAttrs(s) {
  const a = {};
  for (const m of s.matchAll(/([^\s=/"']+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) a[m[1].toLowerCase()] = decode(m[2] ?? m[3] ?? m[4] ?? '');
  return a;
}

/** HTML → cây { tag, attrs, children, parent } / { text }. */
export function parse(html) {
  const root = { tag: 'root', attrs: {}, children: [], parent: null };
  let cur = root;
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*)>|([^<]+|<)/g;
  let m;
  while ((m = re.exec(html))) {
    if (m[0].startsWith('<!--')) continue;
    if (m[5] != null || m[2] == null) { cur.children.push({ text: decode(m[0]), parent: cur }); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) {
      let n = cur;
      while (n && n.tag !== tag) n = n.parent;
      if (n && n.parent) cur = n.parent;
      continue;
    }
    const el = { tag, attrs: parseAttrs(m[3]), children: [], parent: cur };
    cur.children.push(el);
    if (RAW.has(tag)) {
      const end = html.toLowerCase().indexOf(`</${tag}`, re.lastIndex);
      re.lastIndex = end < 0 ? html.length : html.indexOf('>', end) + 1;
      continue;
    }
    if (!VOID.has(tag) && !m[3].trim().endsWith('/')) cur = el;
  }
  return root;
}

const textOf = (n) => (n.text != null ? n.text : n.children.map(textOf).join(''));
const all = (n, out = []) => { for (const c of n.children ?? []) if (c.tag) { out.push(c); all(c, out); } return out; };
const hasImg = (n) => all(n).some((e) => e.tag === 'img');
const classes = (e) => (e.attrs.class ?? '').split(/\s+/);
function replaceWithChildren(e) {
  const i = e.parent.children.indexOf(e);
  for (const c of e.children) c.parent = e.parent;
  e.parent.children.splice(i, 1, ...e.children);
}
const remove = (e) => e.parent.children.splice(e.parent.children.indexOf(e), 1);

/** Làm sạch như WikiHtml.tsx (phần có ảnh hưởng tới chữ / liên kết / ảnh). */
function clean(root, hideInfobox) {
  for (const e of all(root)) {
    const c = classes(e);
    const drop = DROP_TAGS.has(e.tag) || e.attrs.id === 'toc' || DROP_CLASSES.some((k) => c.includes(k))
      || (c.includes('druid-main-images-file') && !c.includes('focused')) || (hideInfobox && (c.includes('druid-infobox') || c.includes('infobox')));
    if (drop && e.parent.children.includes(e)) remove(e);
  }
  for (const e of all(root).reverse()) {
    if (e.tag === 'img') {
      let src = e.attrs['data-src'] || e.attrs.src || '';
      try { src = new URL(src, WIKI).href; } catch { src = ''; }
      if (!/^https:\/\/(cdn\.)?petitplanet\.wiki\//.test(src)) remove(e);
    } else if (e.tag === 'a') {
      const h = e.attrs.href ?? '';
      if (h.startsWith('#') || h.includes('redlink=1')) { replaceWithChildren(e); continue; }
      if (/^https?:\/\//.test(h) || h.startsWith('/')) {
        let abs = '';
        try { abs = new URL(h, WIKI).href; } catch { /* bỏ */ }
        if (!/^https?:/.test(abs) || (/\/File:/.test(abs) && hasImg(e))) replaceWithChildren(e);
      } else if (!internalTitle(h)) {
        replaceWithChildren(e);
      }
    }
  }
  for (const e of all(root)) {
    if (['p', 'div', 'span', 'li'].includes(e.tag) && e.parent.children.includes(e) && !textOf(e).trim() && !hasImg(e)) remove(e);
  }
}

/** Liên kết tương đối (không bắt đầu bằng / hay http) mà trỏ tới trang wiki — web giữ nếu tìm được trang; ở đây coi như không. */
function internalTitle() { return null; }

function leafKey(el) {
  const walk = (n) => {
    if (n.text != null) return n.text;
    if (n.tag === 'a') return `⟦${norm(textOf(n))}⟧`;
    if (n.tag === 'img') return '⟦⟧';
    if (n.tag === 'br') return ' ';
    return n.children.map(walk).join('');
  };
  return norm(el.children.map(walk).join(''));
}

/** Khoá các đoạn chữ của một trang — khớp pageSegments() bên web. */
export function segmentsOf(html, hideInfobox = false) {
  return sectionedSegments(html, hideInfobox).map((s) => s.key);
}

/** Như segmentsOf, kèm tên mục h2 / h3 gần nhất phía trên mỗi đoạn (để chia việc dịch, vd bỏ qua mục Change History). */
export function sectionedSegments(html, hideInfobox = false) {
  const root = parse(html);
  clean(root, hideInfobox);
  const out = [];
  let h2 = '', h3 = '';
  for (const e of all(root)) {
    if (e.tag === 'h2') { h2 = norm(textOf(e)); h3 = ''; }
    else if (e.tag === 'h3') h3 = norm(textOf(e));
    if (!LEAF.has(e.tag) || all(e).some((d) => CONTAINER.has(d.tag))) continue;
    const key = leafKey(e);
    if (/[a-z]/i.test(key.replace(/⟦[^⟧]*⟧/g, ''))) out.push({ key, h2, h3 });
  }
  return out;
}
