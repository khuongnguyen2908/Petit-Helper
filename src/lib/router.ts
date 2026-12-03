import { useEffect, useState } from 'react';

/** Định tuyến bằng dấu # (chạy được trên GitHub Pages không cần cấu hình máy chủ). */
export interface Route { parts: string[]; query: URLSearchParams }

function parse(): Route {
  const h = location.hash.replace(/^#\/?/, '');
  const i = h.indexOf('?');
  // Tách phần "?…" trước khi giải mã, để giá trị lọc có dấu & ? , không làm hỏng đường dẫn
  const path = i < 0 ? h : h.slice(0, i);
  const parts = path.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
  return { parts, query: new URLSearchParams(i < 0 ? '' : h.slice(i + 1)) };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    const on = () => setRoute(parse());
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function href(...parts: string[]): string {
  return '#/' + parts.map((p) => encodeURIComponent(p)).join('/');
}

/** Gắn phần "?…" (bộ lọc) vào đường dẫn. */
export function withQuery(url: string, query: URLSearchParams | string): string {
  const q = query.toString();
  return q ? `${url}?${q}` : url;
}

/** Đường dẫn tới danh sách của một mục, lọc sẵn theo một giá trị (vd Nội thất có bộ "Bazaar"). */
export function filterHref(sectionId: string, key: string, value: string): string {
  return withQuery(href(sectionId), new URLSearchParams([[key, value]]));
}

export function go(url: string, replace = false) {
  if (replace) history.replaceState(history.state, '', url);
  else location.hash = url.replace(/^#/, '');
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
}
