import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/**
 * Ngôn ngữ của dữ liệu wiki: 'vi' = hiện bản dịch (public/dich/vi-*.json), 'en' = nguyên văn tiếng Anh của wiki.
 * Chỉ đổi chữ lấy từ wiki; menu, nút, Mẹo, Hỏi đáp luôn tiếng Việt. Lựa chọn lưu trong localStorage.
 * Chữ chưa có trong từ điển (hoặc để "" = cố ý giữ tiếng Anh) thì hiện nguyên tiếng Anh.
 */
export type Lang = 'vi' | 'en';
type Dict = Record<string, string>;

const KEY = 'petit-helper-ngon-ngu';
let dictPromise: Promise<Dict> | null = null;
function loadDict(): Promise<Dict> {
  dictPromise ??= Promise.all(['vi-ngan', 'vi-dai'].map((f) =>
    fetch(`./dich/${f}.json`).then((r) => (r.ok ? r.json() as Promise<Dict> : {})).catch(() => ({})),
  )).then(([a, b]) => ({ ...a, ...b }));
  return dictPromise;
}

function savedLang(): Lang {
  try { return localStorage.getItem(KEY) === 'en' ? 'en' : 'vi'; } catch { return 'vi'; }
}

interface LangState { lang: Lang; setLang: (l: Lang) => void; t: (s: string) => string }
const identity = (s: string) => s;
const LangContext = createContext<LangState>({ lang: 'en', setLang: () => {}, t: identity });

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(savedLang);
  const [dict, setDict] = useState<Dict | null>(null);
  useEffect(() => {
    if (lang === 'vi' && !dict) loadDict().then(setDict);
  }, [lang, dict]);
  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try { localStorage.setItem(KEY, l); } catch { /* trình duyệt chặn lưu: chỉ đổi trong lần xem này */ }
  }, []);
  const t = useCallback((s: string) => {
    if (lang !== 'vi' || !dict || !s) return s;
    return dict[s.trim()] || s;
  }, [lang, dict]);
  useEffect(() => { document.documentElement.dataset.lang = lang; }, [lang]);
  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Từ điển dịch trang wiki theo đoạn (public/dich/vi-trang.json, xem src/lib/dich-trang.ts) — chỉ tải khi đang ở chế độ VI. */
let pageDictPromise: Promise<Dict> | null = null;
export function usePageDict(): Dict | null {
  const { lang } = useLang();
  const [dict, setDict] = useState<Dict | null>(null);
  useEffect(() => {
    if (lang !== 'vi') return;
    pageDictPromise ??= fetch('./dich/vi-trang.json').then((r) => (r.ok ? r.json() as Promise<Dict> : {})).catch(() => ({}));
    let alive = true;
    pageDictPromise.then((d) => alive && setDict(d));
    return () => { alive = false; };
  }, [lang]);
  return lang === 'vi' ? dict : null;
}
/** Hàm dịch chữ wiki theo ngôn ngữ đang chọn. */
export const useT = () => useContext(LangContext).t;
