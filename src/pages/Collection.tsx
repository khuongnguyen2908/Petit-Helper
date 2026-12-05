import { useEffect, useMemo, useRef, useState } from 'react';
import { useJson, vals, fold, qualityRank, qualityTone, type Row } from '../lib/data';
import { href, go, withQuery } from '../lib/router';
import { useCollected, keyOf } from '../lib/collected';
import { useResolver, type RenameEntry } from '../lib/links';
import { useT, useNames } from '../lib/lang';
import { Ten, tenText } from '../components/Ten';
import { SYNC_SECTION, type Section, type Filter } from '../sections';
import { useSync, syncReady } from '../lib/dong-bo';
import { Img, QualityPill, CollectButton, Loading, ErrorBox, StateBox } from '../components/ui';
import { Detail } from './Detail';

type Owned = 'all' | 'need' | 'have';
const PAGE = 60;

/**
 * Bộ lọc nằm trên đường dẫn (#/noi-that?set=Bazaar&color=Blue&q=…&sort=gia&co=need):
 * bấm Back quay lại vẫn còn, gửi link cho người khác cũng thấy đúng danh sách đã lọc.
 */
export function Collection({ section, selected, query }: { section: Section; selected?: string; query: URLSearchParams }) {
  const { data, error } = useJson<Row[]>(`${section.file}.json`);
  const collected = useCollected();
  const resolver = useResolver();
  const t = useT();
  const names = useNames();
  const q = query.get('q') ?? '';
  const sort = section.sorts.some((s) => s.id === query.get('sort')) ? query.get('sort')! : section.sorts[0].id;
  const owned: Owned = query.get('co') === 'need' || query.get('co') === 'have' ? (query.get('co') as Owned) : 'all';
  const queryKey = query.toString();
  const sel = useMemo(() => {
    const out: Record<string, string[]> = {};
    for (const f of section.filters) {
      const v = query.getAll(f.key).filter(Boolean);
      if (v.length) out[f.key] = v;
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryKey, section]);
  const [panel, setPanel] = useState(false);
  const [limit, setLimit] = useState(PAGE);

  /** Đổi bộ lọc: thay đường dẫn hiện tại (không thêm lịch sử, Back vẫn về trang trước đó). */
  const update = (change: (p: URLSearchParams) => void) => {
    const p = new URLSearchParams(query);
    change(p);
    go(withQuery(selected ? href(section.id, selected) : href(section.id), p), true);
  };
  const setQ = (v: string) => update((p) => (v ? p.set('q', v) : p.delete('q')));
  const setSort = (v: string) => update((p) => (v === section.sorts[0].id ? p.delete('sort') : p.set('sort', v)));
  const setOwned = (v: Owned) => update((p) => (v === 'all' ? p.delete('co') : p.set('co', v)));
  const listHref = withQuery(href(section.id), query);

  // Mở chi tiết từ danh sách thì nút × / Esc quay lại như bấm Back (không để lại một bước lịch sử thừa)
  const openedFromList = useRef(false);
  const prevSelected = useRef(selected);
  useEffect(() => {
    if (!selected) openedFromList.current = false;
    else if (!prevSelected.current) openedFromList.current = true;
    prevSelected.current = selected;
  }, [selected]);

  // Link tới tên cũ của món wiki đã đổi tên → mở món tên mới (thay đường dẫn, không thêm lịch sử)
  const { data: renames } = useJson<RenameEntry[]>('doi-ten.json');
  useEffect(() => {
    if (!selected || !data || data.some((r) => r.page_name === selected)) return;
    const to = renames?.find(([o, , file]) => o === selected && file === section.file)?.[1];
    if (to) go(withQuery(href(section.id, to), query), true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, data, renames, section]);
  const closeDetail = () => {
    if (openedFromList.current) history.back();
    else go(listHref, true);
  };

  const getVals = (f: Filter, r: Row) => (f.get ? f.get(r) : vals(r, f.key));

  // Lọc theo mọi điều kiện trừ một bộ lọc (để đếm số món cho từng lựa chọn của bộ lọc đó)
  const matches = (r: Row, skip?: string) => {
    if (q) {
      const needle = fold(q);
      const desc = String(r.description ?? '');
      const vi = names(r.page_name)?.vi ?? '';
      if (!fold(r.page_name).includes(needle) && !fold(vi).includes(needle) && !fold(desc).includes(needle) && !fold(t(desc)).includes(needle)) return false;
    }
    if (owned !== 'all') {
      const has = collected.has(keyOf(section.id, r.page_name));
      if ((owned === 'have') !== has) return false;
    }
    for (const f of section.filters) {
      if (f.key === skip) continue;
      const want = sel[f.key];
      if (want?.length && !getVals(f, r).some((v) => want.includes(v))) return false;
    }
    return true;
  };

  const rows = useMemo(() => {
    if (!data) return [];
    const cmp = section.sorts.find((s) => s.id === sort)?.cmp ?? section.sorts[0].cmp;
    return data.filter((r) => matches(r)).sort(cmp);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, q, sel, sort, owned, collected, section, t, names]);

  const facets = useMemo(() => {
    if (!data) return [];
    return section.filters.map((f) => {
      const counts = new Map<string, number>();
      for (const r of data) {
        if (!matches(r, f.key)) continue;
        for (const v of new Set(getVals(f, r))) counts.set(v, (counts.get(v) ?? 0) + 1);
      }
      for (const v of sel[f.key] ?? []) if (!counts.has(v)) counts.set(v, 0);
      const entries = [...counts.entries()].sort((a, b) =>
        f.key === 'quality' ? qualityRank(a[0]) - qualityRank(b[0])
          : f.order ? f.order.indexOf(a[0]) - f.order.indexOf(b[0])
          : b[1] - a[1] || a[0].localeCompare(b[0]));
      return { filter: f, entries };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, q, sel, owned, collected, section, t, names]);

  useEffect(() => setLimit(PAGE), [q, sel, sort, owned]);
  // Ô tìm: gõ tới đâu lọc tới đó nhưng chỉ ghi lên đường dẫn sau khi ngừng gõ một chút
  const [qText, setQText] = useState(q);
  useEffect(() => setQText(q), [q]);
  useEffect(() => {
    if (qText === q) return;
    const t = setTimeout(() => setQ(qText), 250);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qText]);

  // Cuộn tới cuối thì hiện thêm
  const sentinel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es[0].isIntersecting && setLimit((l) => l + PAGE), { rootMargin: '600px' });
    io.observe(el);
    return () => io.disconnect();
  }, [rows.length, limit]);

  if (error) return <ErrorBox error={error} />;
  if (!data) return <Loading />;

  const total = data.length;
  const have = data.filter((r) => collected.has(keyOf(section.id, r.page_name))).length;
  const activeCount = Object.values(sel).reduce((n, v) => n + v.length, 0);
  const toggle = (key: string, v: string) =>
    update((p) => {
      const cur = p.getAll(key);
      p.delete(key);
      for (const x of cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v]) p.append(key, x);
    });
  const clearFilters = () => update((p) => section.filters.forEach((f) => p.delete(f.key)));
  const clearAll = () => { setQText(''); update((p) => { for (const k of [...p.keys()]) if (k !== 'sort') p.delete(k); }); };
  const current = selected ? data.find((r) => r.page_name === selected) : undefined;

  return (
    <div className="collection">
      <div className="page-head">
        <Img file={section.icon} size={64} alt="" className="page-icon" />
        <div>
          <h1>{section.label}</h1>
          <p className="muted">{section.blurb}</p>
        </div>
        <div className="progress" title="Số món bạn đã đánh dấu Đã có">
          <div className="progress-text"><b>{have}</b> / {total} đã có</div>
          <div className="progress-bar"><span style={{ width: `${total ? (have / total) * 100 : 0}%` }} /></div>
          <SyncHint />
        </div>
      </div>

      <div className="toolbar">
        <div className="field grow">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
          <input type="search" placeholder={`Tìm trong ${section.label.toLowerCase()}…`} value={qText} onChange={(e) => setQText(e.target.value)} aria-label="Tìm theo tên" />
        </div>
        <div className="seg" role="group" aria-label="Lọc theo đã có">
          {([['all', 'Tất cả'], ['need', 'Chưa có'], ['have', 'Đã có']] as const).map(([id, label]) => (
            <button key={id} type="button" className={owned === id ? 'on' : ''} onClick={() => setOwned(id)}>{label}</button>
          ))}
        </div>
        <label className="field select">
          <span className="sr-only">Sắp xếp</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {section.sorts.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
        <button type="button" className="btn filter-btn" onClick={() => setPanel(true)}>
          Bộ lọc{activeCount ? ` (${activeCount})` : ''}
        </button>
      </div>

      <div className="collection-body">
        <aside className={`filters ${panel ? 'open' : ''}`} aria-label="Bộ lọc">
          <div className="filters-head">
            <b>Bộ lọc</b>
            {activeCount > 0 && <button type="button" className="link-btn" onClick={clearFilters}>Bỏ chọn hết</button>}
            <button type="button" className="close-btn" onClick={() => setPanel(false)} aria-label="Đóng bộ lọc">×</button>
          </div>
          {facets.map(({ filter, entries }) => (
            <FacetGroup key={filter.key} label={filter.label} entries={entries} picked={sel[filter.key] ?? []} itemNames={filter.key === 'ingredient'}
              onToggle={(v) => toggle(filter.key, v)} />
          ))}
          <button type="button" className="btn primary filters-done" onClick={() => setPanel(false)}>Xem {rows.length} kết quả</button>
        </aside>
        {panel && <div className="scrim" onClick={() => setPanel(false)} />}

        <section className="results" aria-live="polite">
          <div className="results-head">
            <span><b>{rows.length}</b> kết quả</span>
            {(activeCount > 0 || q || owned !== 'all') && <button type="button" className="link-btn" onClick={clearAll}>Xoá bộ lọc</button>}
            <div className="chips">
              {Object.entries(sel).flatMap(([k, vs]) => vs.map((v) => (
                <button key={k + v} type="button" className="chip on" onClick={() => toggle(k, v)}>{k === 'ingredient' ? tenText(names(v), v) : t(v)} ×</button>
              )))}
            </div>
          </div>
          {rows.length === 0 ? (
            <StateBox>Không có món nào khớp. <button type="button" className="link-btn" onClick={clearAll}>Xoá bộ lọc</button></StateBox>
          ) : (
            <ul className="grid">
              {rows.slice(0, limit).map((r) => (
                <li key={r.page_name} className="card-wrap">
                  <a className={`card tone-${qualityTone(r.quality)}`} href={withQuery(href(section.id, r.page_name), query)}>
                    <div className="card-img"><Img file={r.image} size={128} alt={r.page_name} missing="gardevoir" /></div>
                    <div className="card-body">
                      <div className="card-title"><Ten name={r.page_name} /></div>
                      <div className="card-sub">{section.subtitle(r, t)}</div>
                      <QualityPill q={r.quality} />
                    </div>
                  </a>
                  <CollectButton section={section.id} name={r.page_name} compact />
                </li>
              ))}
            </ul>
          )}
          {limit < rows.length && <div ref={sentinel} className="sentinel"><button type="button" className="btn" onClick={() => setLimit((l) => l + PAGE)}>Xem thêm</button></div>}
        </section>
      </div>

      {selected && (
        <Detail
          section={section}
          row={current}
          name={selected}
          resolver={resolver}
          query={query}
          onClose={closeDetail}
        />
      )}
    </div>
  );
}

/** itemNames: giá trị là tên món (vd nguyên liệu) → hiện tên Việt của món thay vì từ điển chữ ngắn. */
function FacetGroup({ label, entries, picked, onToggle, itemNames }: {
  label: string; entries: [string, number][]; picked: string[]; onToggle: (v: string) => void; itemNames?: boolean;
}) {
  const t = useT();
  const names = useNames();
  const [more, setMore] = useState(false);
  const [open, setOpen] = useState(true);
  if (!entries.length) return null;
  const shown = more ? entries : entries.slice(0, 10);
  return (
    <div className="facet">
      <button type="button" className="facet-title" aria-expanded={open} onClick={() => setOpen(!open)}>
        {label}{picked.length > 0 && <span className="badge">{picked.length}</span>}
        <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 8l5 5 5-5" /></svg>
      </button>
      {open && (
        <div className="facet-chips">
          {shown.map(([v, n]) => (
            <button key={v} type="button" className={`chip ${picked.includes(v) ? 'on' : ''}`} disabled={n === 0 && !picked.includes(v)}
              onClick={() => onToggle(v)}>
              {itemNames ? tenText(names(v), v) : t(v)} <span className="n">{n}</span>
            </button>
          ))}
          {entries.length > 10 && (
            <button type="button" className="link-btn" onClick={() => setMore(!more)}>{more ? 'Thu gọn' : `Xem thêm ${entries.length - 10}`}</button>
          )}
        </div>
      )}
    </div>
  );
}

/** Dòng nhỏ dưới thanh tiến độ: đang đồng bộ hay chỉ lưu trên máy này. */
function SyncHint() {
  const st = useSync();
  if (!syncReady) return null;
  return (
    <a className="sync-hint" href={href(SYNC_SECTION.id)}>
      {st.code ? (st.status === 'error' ? 'Đồng bộ đang lỗi — xem' : 'Đã bật đồng bộ') : 'Chỉ lưu trên máy này · Đồng bộ sang máy khác'}
    </a>
  );
}
