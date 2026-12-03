# Sổ bài học

Những lỗi đã gặp và đã sửa trong dự án này. Trước mỗi việc có sửa file: đọc **Luôn nhớ** và **Mục lục**, rồi chỉ đọc nhóm khớp
với việc sắp làm. Bài dùng được cho dự án khác thì ghi thêm vào kho (chung/BAI-HOC-CHUNG.md).
Quy trình và lúc nào cần ghi: `.claude/skills/quy-trinh-lam-viec/SKILL.md`.

## Luôn nhớ
- Trình duyệt của app không tải được ảnh / trang của petitplanet.wiki (chặn chữ "Claude") — không lách, nhờ người dùng xem ảnh.
- Sau khi sửa script lấy dữ liệu: xem số dòng từng bảng in ra, so với lần trước; tụt mạnh là lỗi script, không phải wiki.

## Mục lục
| Nhóm | Đọc khi | Các bài |
|---|---|---|
| 1. Lấy dữ liệu từ wiki | Sửa `scripts/lay-du-lieu.mjs`, thêm bảng / trang mới | Bảng ra 0 dòng vì trường true/false; Wiki chặn trình duyệt của app |

Mẫu một bài (ghi vào đúng nhóm, mới nhất lên đầu nhóm; trùng chủ đề thì bổ sung bài cũ; tối đa khoảng 8 dòng):

    ### Tên lỗi
    - Ngày: dd/mm/yyyy
    - Chuyện gì xảy ra: người dùng thấy gì
    - Nguyên nhân: vì sao bị
    - Đã sửa thế nào: file, chỗ nào
    - Lần sau tránh bằng cách: làm gì cụ thể để không bị lại

---

## 1. Lấy dữ liệu từ wiki

### Bảng ra 0 dòng vì đọc sai trường true/false
- Ngày: 03/12/2026
- Chuyện gì xảy ra: lần chạy đầu, Quần áo / Món ăn / Vật phẩm / Bộ sưu tập ra 0 dòng (Sinh vật, Hàng xóm vẫn đủ).
- Nguyên nhân: API gọi với `formatversion=2` trả trường `removed` là `false` cho mọi dòng; script coi "có giá trị" là đã gỡ khỏi game nên lọc bỏ hết.
- Đã sửa thế nào: `cleanRow` trong `scripts/lay-du-lieu.mjs` — trường BOOLEAN chỉ là true khi giá trị đúng bằng `true`.
- Lần sau tránh bằng cách: đổi `formatversion` hay thêm trường kiểu BOOLEAN thì in thử vài dòng thô; luôn so số dòng in ra với lần trước.

### Wiki chặn trình duyệt của app (ảnh không hiện khi AI thử)
- Ngày: 03/12/2026
- Chuyện gì xảy ra: web thử trong trình duyệt của app không hiện ảnh nào; mở thẳng link ảnh ra trang "Sorry, you have been blocked" (403).
- Nguyên nhân: Cloudflare của wiki chặn user-agent có chữ "Claude" (robots.txt của wiki cũng chặn ClaudeBot). Chrome thường: 200.
- Đã sửa thế nào: không sửa (không lách). Kiểm ảnh có thật bằng API `titles=File:...`; ảnh lỗi thì web hiện ô chữ cái.
- Lần sau tránh bằng cách: kiểm phần ảnh bằng `curl` UA Chrome hoặc nhờ người dùng xem trên trình duyệt của họ; ghi rõ "chưa thấy ảnh" khi báo.
