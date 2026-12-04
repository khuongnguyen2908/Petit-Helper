import { useNames, type VietName } from '../lib/lang';

export const TAM_TITLE = 'Tên tạm dịch — tên trong game có thể khác. Gửi ảnh chụp game qua mục Góp ý để sửa.';

/**
 * Tên món: chế độ VI và có tên Việt → tên Việt to + tên Anh nhỏ bên dưới (để tra wiki / nói chuyện với người chơi bản Anh);
 * tên tạm dịch có dấu * (rê chuột xem giải thích). Chế độ EN hoặc chưa có tên Việt → tên Anh như cũ.
 * `en={false}`: chỉ hiện tên Việt (tên Anh nằm trong title) — dùng ở chỗ chật như ô nguyên liệu.
 */
export function Ten({ name, en = true }: { name: string; en?: boolean }) {
  const n = useNames()(name);
  if (!n) return <>{name}</>;
  return (
    <span className="ten" title={en ? undefined : name}>
      <span className="ten-vi">{n.vi}{n.tam && <sup className="ten-tam" title={TAM_TITLE}>*</sup>}</span>
      {en && <span className="ten-en">{name}</span>}
    </span>
  );
}

/** Chữ thường (không thẻ) của tên: "Tên Việt*" / tên Anh — cho alt, nhãn lọc, tìm kiếm. */
export const tenText = (n: VietName | null, name: string) => (n ? n.vi + (n.tam ? '*' : '') : name);
