import { useMemo } from 'react';
import { useJson, vals, type Row } from '../lib/data';
import type { Resolver } from '../lib/links';
import { useT, usePageDict } from '../lib/lang';
import { href, withQuery } from '../lib/router';
import { Img } from './ui';
import { Ten } from './Ten';

/**
 * Hàng xóm: quà tặng (Rất thích / Thích / Không thích), Kỷ vật, Kỹ năng gắn kết — vẽ bằng hình.
 * Quà là món có trang → ảnh món; quà là nhóm (màu, chất liệu, kiểu…) → ảnh một món ví dụ thuộc nhóm
 * (public/data/qua-tang.json, scripts/qua-tang.mjs), bấm mở danh sách đã lọc sẵn mọi món thuộc nhóm.
 * Kỷ vật + Kỹ năng gắn kết đọc từ bảng trong trang wiki của hàng xóm (pages/<tên>.json).
 */
interface GiftHint { kind: string; section: string; file: string | null; example: string | null; filter: [string, string] | null; q: string | null }

/** Chữ đứng trước tên nhóm (như ảnh hướng dẫn trong game: "Màu sắc: Đỏ", "Chất liệu: Nhựa"). */
const KIND_LABEL: Record<string, string> = {
  color: 'Màu sắc', material: 'Chất liệu', furniture: 'Nội thất', clothing: 'Quần áo', style: 'Phong cách',
  dish: 'Kiểu món', contains: 'Món ăn', creature: 'Sinh vật', item: 'Vật phẩm',
};

/** Điểm Gắn kết theo trang wiki "Neighbors" (người dùng chọn ghi theo wiki). */
const GROUPS: { key: 'loves' | 'likes' | 'dislikes'; title: string; note: string; tone: string }[] = [
  { key: 'loves', title: 'Rất thích', note: 'thường +2 đến +4 điểm Gắn kết', tone: 'love' },
  { key: 'likes', title: 'Thích', note: 'thường +1 đến +2 điểm Gắn kết', tone: 'like' },
  { key: 'dislikes', title: 'Không thích', note: 'hàng xóm từ chối nhận, không bị trừ điểm', tone: 'dislike' },
];

function hintHref(h: GiftHint): string {
  const p = new URLSearchParams();
  if (h.filter) {
    const [k, raw] = h.filter;
    p.set(k, vals({ page_name: '', [k]: raw } as Row, k)[0] ?? raw);
  } else if (h.q) p.set('q', h.q);
  return withQuery(href(h.section), p);
}

function GiftCard({ value, resolver, hints }: { value: string; resolver: Resolver; hints: Record<string, GiftHint> }) {
  const t = useT();
  const h = hints[value];
  if (h) {
    const kind = KIND_LABEL[h.kind];
    return (
      <a className="gift-card" href={hintHref(h)} title={`${h.example ? `Ví dụ: ${h.example}. ` : ''}Bấm để xem mọi món thuộc nhóm này`}>
        <span className="gift-label">{kind && <span className="gift-kind">{kind}:</span>} {t(value)}</span>
        <Img file={h.file ?? undefined} size={64} alt={value} className="gift-img" />
        <span className="gift-sub">{t(value) !== value ? value : 'nhóm'}</span>
      </a>
    );
  }
  const e = resolver.entry(value);
  const to = e ? resolver.resolve(value) : null;
  const inner = (
    <>
      <span className="gift-label"><Ten name={value} en={false} /></span>
      <Img file={e?.[2]} size={64} alt={value} className="gift-img" />
      <span className="gift-sub">{value}</span>
    </>
  );
  return to ? <a className="gift-card" href={to}>{inner}</a> : <span className="gift-card">{inner}</span>;
}

export function NeighborGifts({ row, resolver }: { row: Row; resolver: Resolver }) {
  const { data: raw } = useJson<Record<string, GiftHint>>('qua-tang.json');
  // Khoá file là chữ gốc của wiki; web gộp tên kiểu số ít / số nhiều (Shore-Dweller → Shore-Dwellers) → thêm khoá đã gộp
  const hints = useMemo(() => {
    const out: Record<string, GiftHint> = { ...raw };
    for (const [k, h] of Object.entries(raw ?? {})) {
      const n = vals({ page_name: '', likes: k } as Row, 'likes')[0];
      if (n && !out[n]) out[n] = h;
    }
    return out;
  }, [raw]);
  const groups = GROUPS.map((g) => ({ ...g, values: vals(row, g.key) })).filter((g) => g.values.length);
  if (!groups.length) return null;
  return (
    <section className="panel">
      <h2>Quà tặng</h2>
      <div className="gift-groups">
        {groups.map((g) => (
          <div key={g.key} className={`gift-group ${g.tone}`}>
            <h3>{g.title} <span className="muted small">— {g.note}</span></h3>
            <div className="gift-list">
              {g.values.map((v) => <GiftCard key={v} value={v} resolver={resolver} hints={hints ?? {}} />)}
            </div>
          </div>
        ))}
      </div>
      <p className="muted small">Ô ghi “Màu sắc: …”, “Chất liệu: …” là nhóm: tặng món nào thuộc nhóm cũng được, hình là một món ví dụ. Bấm để xem mọi món trong nhóm.</p>
    </section>
  );
}

interface Keepsake { stage: string; file?: string; name: string; amount: string; costFile?: string; cost: string }
interface Talent { lv: string; name: string; desc: string }

/** Tên file ảnh từ link ảnh thu nhỏ của wiki (…/thumb/<file>/48px-<file>). */
function fileOf(img: Element | null): string | undefined {
  const src = img?.getAttribute('src') ?? '';
  const m = /\/thumb\/([^/]+)\//.exec(src) ?? /\/([^/]+)$/.exec(src);
  return m ? decodeURIComponent(m[1]).replace(/_/g, ' ') : undefined;
}
const text = (n: Element | null | undefined) => (n?.textContent ?? '').replace(/\s+/g, ' ').trim();

/** Bảng ngay sau tiêu đề h2 có id cho trước (dừng ở tiêu đề h2 kế tiếp). */
function tableAfter(doc: Document, id: string): HTMLTableElement | null {
  const h = doc.getElementById(id);
  let n = (h?.closest('.mw-heading') ?? h)?.nextElementSibling ?? null;
  while (n && !n.matches('.mw-heading2, h2')) {
    if (n.tagName === 'TABLE') return n as HTMLTableElement;
    const inner = n.querySelector('table');
    if (inner) return inner;
    n = n.nextElementSibling;
  }
  return null;
}

function parsePage(html: string): { keepsakes: Keepsake[]; talents: Talent[] } {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const keepsakes: Keepsake[] = [];
  for (const tr of tableAfter(doc, 'Keepsakes')?.querySelectorAll('tr') ?? []) {
    const td = tr.querySelectorAll(':scope > td');
    if (td.length < 3) continue;
    const costCell = td[3];
    keepsakes.push({
      stage: text(td[0]), file: fileOf(td[1].querySelector('img')), name: text(td[2]),
      amount: text(td[1]).replace(/\D+/g, ''), costFile: fileOf(costCell?.querySelector('img') ?? null), cost: text(costCell),
    });
  }
  const talents: Talent[] = [];
  for (const tr of tableAfter(doc, 'Bond_Talents')?.querySelectorAll('tr') ?? []) {
    const td = tr.querySelectorAll(':scope > td');
    if (td.length >= 3) talents.push({ lv: text(td[0]), name: text(td[1]), desc: text(td[2]) });
  }
  return { keepsakes, talents };
}

export function NeighborKeepsakes({ name, html, resolver }: { name: string; html: string; resolver: Resolver }) {
  const { keepsakes, talents } = useMemo(() => parsePage(html), [html]);
  const dict = usePageDict();
  if (!keepsakes.length && !talents.length) return null;
  return (
    <section className="panel">
      {keepsakes.length > 0 && (
        <>
          <h2>Phần thưởng Keepsakes của {name}</h2>
          <div className="keep-list">
            {keepsakes.map((k) => {
              const to = resolver.resolve(k.name);
              const inner = (
                <>
                  <span className="gift-label">Giai đoạn {k.stage.padStart(2, '0')}</span>
                  <Img file={k.file} size={64} alt={k.name} className="gift-img" />
                  <span className="keep-name">{k.amount && k.amount !== '1' ? `${k.amount} ` : ''}<Ten name={k.name} en={false} /></span>
                  {k.cost && <span className="keep-cost" title="Giá đổi"><Img file={k.costFile} size={48} alt="" className="keep-cost-icon" />{k.cost}</span>}
                </>
              );
              return to ? <a key={k.stage} className="gift-card keep-card" href={to}>{inner}</a> : <span key={k.stage} className="gift-card keep-card">{inner}</span>;
            })}
          </div>
        </>
      )}
      {talents.length > 0 && (
        <>
          <h2 className={keepsakes.length ? 'panel-h2-gap' : undefined}>Bond Talent</h2>
          <ul className="talent-list">
            {talents.map((x) => (
              <li key={x.lv + x.name}>
                <span className="talent-lv">Cấp {x.lv}</span>
                <span><b>{x.name}</b><span className="muted"> — {dict?.[x.desc] || x.desc}</span></span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
