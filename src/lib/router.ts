import { useEffect, useState } from 'react';

/** Định tuyến bằng dấu # (chạy được trên GitHub Pages không cần cấu hình máy chủ). */
export interface Route { parts: string[]; query: URLSearchParams }

function parse(): Route {
  const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  const [path, q = ''] = h.split('?');
  return { parts: path.split('/').filter(Boolean), query: new URLSearchParams(q) };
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

export function go(url: string, replace = false) {
  if (replace) history.replaceState(null, '', url);
  else location.hash = url.replace(/^#/, '');
  if (replace) window.dispatchEvent(new HashChangeEvent('hashchange'));
}
