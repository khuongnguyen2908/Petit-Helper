import { Fragment } from 'react';
import { useJson, vals, type Row } from '../lib/data';
import type { Resolver } from '../lib/links';
import { useT } from '../lib/lang';
import { href } from '../lib/router';
import { Img, QualityPill } from './ui';
import { Ten } from './Ten';

/**
 * Công thức nấu ăn vẽ bằng icon wiki: [dụng cụ] nguyên liệu + nguyên liệu … → món.
 * Dữ liệu: dishes.json (ingredients: mỗi ô là danh sách lựa chọn + độ hiếm cần có) + nau-an.json (icon nhóm nguyên liệu / dụng cụ nấu,
 * script lấy mỗi ngày). Nguyên liệu là món có trang → bấm mở trang món; nguyên liệu dạng nhóm (Fruit, Meat…) viền nét đứt = món nào trong nhóm cũng được.
 */
export interface Slot { options: string[]; quality: string | null }
export const slotsOf = (r: Row) => ((r.ingredients as Slot[] | undefined) ?? []).filter((s) => s.options?.length);

export function useCookIcons(): Record<string, string> {
  const { data } = useJson<{ icons: Record<string, string> }>('nau-an.json');
  return data?.icons ?? {};
}

/** Một nguyên liệu. onGroup: bấm vào ô nhóm (vd trang Nấu ăn lọc theo nhóm đó); không có thì ô nhóm không bấm được. */
function Ingredient({ name, resolver, icons, onGroup }: { name: string; resolver: Resolver; icons: Record<string, string>; onGroup?: (g: string) => void }) {
  const e = resolver.entry(name);
  const to = e ? resolver.resolve(name) : null;
  const group = !e;
  const inner = (
    <>
      <Img file={e?.[2] || icons[name]} size={48} alt={name} className="cook-icon" />
      <span className="cook-name"><Ten name={name} /></span>
    </>
  );
  if (to) return <a className="cook-item" href={to}>{inner}</a>;
  const title = `Nhóm: dùng nguyên liệu nào thuộc nhóm “${name}” cũng được`;
  if (group && onGroup) return <button type="button" className="cook-item group" title={title + ' — bấm để xem các món dùng nhóm này'} onClick={() => onGroup(name)}>{inner}</button>;
  return <span className={`cook-item ${group ? 'group' : ''}`} title={group ? title : undefined}>{inner}</span>;
}

/** Ô nguyên liệu: một hoặc nhiều lựa chọn ("hoặc"), kèm độ hiếm cần có nếu công thức đòi. */
function SlotView({ slot, resolver, icons, onGroup }: { slot: Slot; resolver: Resolver; icons: Record<string, string>; onGroup?: (g: string) => void }) {
  return (
    <div className="cook-slot">
      <div className="cook-options">
        {slot.options.map((o, i) => (
          <Fragment key={o + i}>
            {i > 0 && <span className="cook-or">hoặc</span>}
            <Ingredient name={o} resolver={resolver} icons={icons} onGroup={onGroup} />
          </Fragment>
        ))}
      </div>
      {slot.quality && <div className="cook-quality" title={`Nguyên liệu phải có độ hiếm ${slot.quality}`}><QualityPill q={slot.quality} /></div>}
    </div>
  );
}

/** Dụng cụ nấu: icon + tên (từ điển chữ ngắn). */
export function Kitchenware({ name, icons }: { name: string; icons: Record<string, string> }) {
  const t = useT();
  return (
    <span className="cook-tool" title="Dụng cụ nấu">
      <Img file={icons[name]} size={48} alt={name} className="cook-icon" />
      <span className="cook-name">{t(name)}</span>
    </span>
  );
}

/** Công thức một món. withDish: thêm "→ món" ở cuối (bảng chi tiết món thì không cần, đã có ảnh món ở trên). */
export function DishRecipe({ row, resolver, withDish = false, onGroup }: { row: Row; resolver: Resolver; withDish?: boolean; onGroup?: (g: string) => void }) {
  const icons = useCookIcons();
  const slots = slotsOf(row);
  const tool = vals(row, 'kitchenware')[0];
  if (!slots.length) return null;
  return (
    <div className="cook-recipe">
      {tool && <><Kitchenware name={tool} icons={icons} /><span className="cook-op">:</span></>}
      {slots.map((s, i) => (
        <Fragment key={i}>
          {i > 0 && <span className="cook-op">+</span>}
          <SlotView slot={s} resolver={resolver} icons={icons} onGroup={onGroup} />
        </Fragment>
      ))}
      {withDish && (
        <>
          <span className="cook-op cook-arrow">→</span>
          <a className="cook-item cook-result" href={href('mon-an', row.page_name)}>
            <Img file={row.image as string | undefined} size={48} alt={row.page_name} className="cook-icon" />
            <span className="cook-name"><Ten name={row.page_name} /></span>
          </a>
        </>
      )}
    </div>
  );
}
