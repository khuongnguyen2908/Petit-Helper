import type { Resolver } from '../lib/links';
import { Img } from './ui';

/**
 * Hình minh hoạ cho mẹo hoa (mục Mẹo): vẽ bằng icon wiki của từng bông hoa, bấm vào mở trang món.
 * - FlowerGroups: hàng hoa theo thiên hà.
 * - FlowerSpecies: hạt mua được + công thức lai của một loài.
 * - FlowerGrid: ô 3×3 trước / sau khi lai.
 * - Layouts: các kiểu xếp ô (chữ A / B hoặc icon) để lai hoa, ra rau quả Plump / Strange / Dreamcrown.
 * - ColorFamilies: các hệ màu nhuộm, mỗi hệ 6 sắc.
 */

/** Một bông hoa: icon + tên (tên tiếng Anh như trong game), bấm mở trang món nếu web có. */
function Flower({ name, label, resolver, tag }: { name: string; label?: string; resolver: Resolver; tag?: string }) {
  const e = resolver.entry(name);
  const to = resolver.resolve(name);
  const inner = (
    <>
      <Img file={e?.[2]} size={48} alt={name} className="flower-icon" />
      <span className="flower-name">{label ?? name}</span>
      {tag && <span className="flower-tag">{tag}</span>}
    </>
  );
  return to ? <a className="flower" href={to}>{inner}</a> : <span className="flower">{inner}</span>;
}

/** Hoa theo thiên hà: { ten: 'Hexia', hoa: [[tên bông dùng làm icon, chữ hiện ra], …] } */
export interface FlowerGroupData { ten: string; hoa: [string, string][] }

export function FlowerGroups({ groups, resolver }: { groups: FlowerGroupData[]; resolver: Resolver }) {
  return (
    <div className="flower-groups">
      {groups.map((g) => (
        <div key={g.ten} className="flower-box">
          <div className="flower-box-title">{g.ten}</div>
          <div className="flower-row">
            {g.hoa.map(([name, label]) => <Flower key={name} name={name} label={label} resolver={resolver} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Một loài hoa: `hat` 3 màu mua hạt, `nui` màu chỉ có khi mở vùng núi, `cong` [hoa A, hoa B, ra hoa] (A = B là 2 bông cùng màu). */
export interface FlowerSpeciesData { loai: string; hat: string[]; nui?: string; cong: [string, string, string][] }

export function FlowerSpecies({ list, resolver, baseLabel = 'Mua hạt' }: { list: FlowerSpeciesData[]; resolver: Resolver; baseLabel?: string }) {
  return (
    <div className="flower-species-list">
      {list.map((s) => (
        <div key={s.loai} className="flower-box">
          <div className="flower-box-title">{s.loai}</div>
          <div className="flower-species">
            <div>
              <div className="flower-sub">{baseLabel}</div>
              <div className="flower-row">
                {s.hat.map((h) => <Flower key={h} name={h} resolver={resolver} tag={h === s.nui ? 'Vùng núi' : undefined} />)}
              </div>
            </div>
            <div>
              <div className="flower-sub">Lai ra màu mới</div>
              <FlowerRecipes list={s.cong} resolver={resolver} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Các dòng công thức [hoa A, hoa B, ra hoa] → "[A] + [B] → [ra]". `mark` = tên hoa cần tô đậm (trang chi tiết). */
export function FlowerRecipes({ list, resolver, mark }: { list: [string, string, string][]; resolver: Resolver; mark?: string }) {
  return (
    <ul className="flower-recipes">
      {list.map(([a, b, r]) => (
        <li key={`${a}|${b}|${r}`}>
          {[a, b, r].map((n, i) => (
            <span key={i} className="flower-step">
              {i === 1 && <span className="flower-op" aria-label="cộng">+</span>}
              {i === 2 && <span className="flower-op flower-arrow" aria-label="ra">→</span>}
              <span className={n === mark ? 'flower-mark' : undefined}><Flower name={n} resolver={resolver} /></span>
            </span>
          ))}
        </li>
      ))}
    </ul>
  );
}

/** Ô 3×3 trước / sau: 9 ô mỗi bên (null = ô trống), `moi` = vị trí ô vừa mọc hoa mới ở hình sau. */
export interface FlowerGridData { truoc: (string | null)[]; sau: (string | null)[]; moi: number; chuTruoc: string; chuSau: string; giua: string }

function Grid({ cells, mark, resolver }: { cells: (string | null)[]; mark?: number; resolver: Resolver }) {
  return (
    <div className="flower-grid">
      {cells.map((c, i) => (
        <span key={i} className={`flower-cell ${c ? '' : 'empty'} ${i === mark ? 'new' : ''}`}>
          {c && <Img file={resolver.entry(c)?.[2]} size={48} alt={c} />}
        </span>
      ))}
    </div>
  );
}

export function FlowerGrid({ grid, resolver }: { grid: FlowerGridData; resolver: Resolver }) {
  return (
    <figure className="flower-box flower-grid-pic">
      <div>
        <Grid cells={grid.truoc} resolver={resolver} />
        <figcaption>{grid.chuTruoc}</figcaption>
      </div>
      <div className="flower-grid-arrow"><span>{grid.giua}</span>→</div>
      <div>
        <Grid cells={grid.sau} mark={grid.moi} resolver={resolver} />
        <figcaption>{grid.chuSau}</figcaption>
      </div>
    </figure>
  );
}

/**
 * Hình cách xếp ô (mẹo hoa + rau quả, đầu trang Lai hoa): vài lưới đặt cạnh nhau.
 * Mỗi ô: 'A' / 'B' (ô chữ), tên món (icon wiki, bấm mở trang món) hoặc null (ô trống, vẽ mờ).
 * `cot` = số cột (mặc định 3), `ra` = món tạo ra (hiện sau mũi tên), `ten` / `ghiChu` = chữ dưới lưới.
 * `chuThich` + `viDu` [chữ ô, tên món] hiện dưới cả hình.
 */
export interface LayoutPicData { ten?: string; ghiChu?: string; cot?: number; o: (string | null)[]; ra?: string }
export interface LayoutData { hinh: LayoutPicData[]; chuThich?: string; viDu?: [string, string][] }

const isLetter = (c: string) => c.length <= 2;

function LayoutCell({ c, resolver }: { c: string | null; resolver: Resolver }) {
  if (!c) return <span className="flower-cell empty layout-empty" />;
  if (isLetter(c)) return <span className={`flower-cell layout-letter layout-${c.toLowerCase()}`}>{c}</span>;
  const to = resolver.resolve(c);
  const img = <Img file={resolver.entry(c)?.[2]} size={48} alt={c} />;
  return to ? <a className="flower-cell" href={to} title={c}>{img}</a> : <span className="flower-cell" title={c}>{img}</span>;
}

export function Layouts({ data, resolver }: { data: LayoutData; resolver: Resolver }) {
  return (
    <figure className="flower-box layout-pic">
      <div className="layout-row">
        {data.hinh.map((h, k) => (
          <div key={k} className="layout-item">
            <div className="layout-grids">
              <div className="flower-grid" style={{ gridTemplateColumns: `repeat(${h.cot ?? 3}, 52px)` }}>
                {h.o.map((c, i) => <LayoutCell key={i} c={c} resolver={resolver} />)}
              </div>
              {h.ra && (
                <>
                  <div className="flower-grid-arrow">→</div>
                  <Flower name={h.ra} resolver={resolver} />
                </>
              )}
            </div>
            {h.ten && <div className="layout-name">{h.ten}</div>}
            {h.ghiChu && <div className="layout-note">{h.ghiChu}</div>}
          </div>
        ))}
      </div>
      {(data.chuThich || data.viDu) && (
        <figcaption className="layout-legend">
          {data.chuThich}
          {data.viDu && (
            <>
              {' '}Ví dụ:{' '}
              {data.viDu.map(([k, name], i) => {
                const to = resolver.resolve(name);
                const inner = <><Img file={resolver.entry(name)?.[2]} size={28} alt="" className="layout-ex-icon" />{name}</>;
                return (
                  <span key={k} className="layout-ex-item">
                    <b className={`layout-key layout-${k.toLowerCase()}`}>{k}</b> ={' '}
                    {to ? <a className="layout-ex" href={to}>{inner}</a> : <span className="layout-ex">{inner}</span>}
                    {i < data.viDu!.length - 1 ? ',' : '.'}
                  </span>
                );
              })}
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/** Hệ màu nhuộm: tên hệ + 6 mã màu (đo từ ảnh minh hoạ), `ghiChu` hiện cạnh tên. */
export interface ColorFamilyData { ten: string; mau: string[]; ghiChu?: string }

export function ColorFamilies({ list }: { list: ColorFamilyData[] }) {
  return (
    <div className="flower-box color-families">
      {list.map((f) => (
        <div key={f.ten} className="color-family">
          <div className="color-family-name">{f.ten}{f.ghiChu && <span className="flower-tag">{f.ghiChu}</span>}</div>
          <div className="color-dots">
            {f.mau.map((m, i) => <span key={i} className="color-dot" style={{ background: m }} title={m} />)}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Tên hoa trong hình — đưa vào chữ lọc của trang Mẹo. */
export function flowerWords(t: { nhomHoa?: FlowerGroupData[]; loaiHoa?: FlowerSpeciesData[]; mau?: ColorFamilyData[]; xepO?: LayoutData }): string[] {
  return [
    ...(t.xepO?.hinh ?? []).flatMap((h) => [h.ten ?? '', h.ghiChu ?? '', h.ra ?? '', ...h.o.filter((c): c is string => !!c && !isLetter(c))]),
    ...(t.xepO?.viDu ?? []).map(([, n]) => n),
    ...(t.nhomHoa ?? []).flatMap((g) => [g.ten, ...g.hoa.flat()]),
    ...(t.loaiHoa ?? []).flatMap((s) => [s.loai, ...s.hat, ...s.cong.flat()]),
    ...(t.mau ?? []).map((f) => f.ten),
  ];
}
