# Máy chủ đồng bộ "Đã có" + Góp ý

Cloudflare Worker + cơ sở dữ liệu D1 (gói miễn phí), tài khoản Cloudflare của Khương.
Web gọi tới: https://petit-helper-dong-bo.khuongnguyen2908.workers.dev (ghi trong `src/lib/dong-bo.ts`, `SYNC_URL`).

- Không tài khoản, không email: mỗi người giữ một mã 12 ký tự; ai có mã thì đọc / ghi danh sách của mã đó.
- API: `POST /v1/ma`, `GET /v1/ma/:mã`, `PUT /v1/ma/:mã` — mô tả ở đầu `src/index.js`.
- Chỉ web `https://khuongnguyen2908.github.io` (và localhost để chạy thử) được gọi từ trình duyệt (`ALLOWED_ORIGINS` trong `wrangler.toml`).
- Bảng `ma` (`schema.sql`): mã, danh sách món (JSON), giờ sửa, giờ tạo.
- **Góp ý** (trang `#/gop-y`): `GET / POST /v1/gop-y`, quản lý `PATCH /v1/gop-y/:id` — mô tả ở đầu `src/gop-y.js`.
  Bảng `gop_y`: tên, loại, nội dung, món liên quan, giờ gửi, đã ẩn, trả lời. Không lưu IP thật (chỉ mã băm để đếm 5 lần / giờ).
- **Code game ghi tay** (trang `#/code`): `GET /v1/code` (ai cũng đọc), thêm / sửa / xoá / ẩn code wiki cần mật khẩu quản lý — mô tả ở đầu `src/code-tay.js`.
  Bảng `code_tay` (code, quà, máy chủ, hạn, nguồn, ghi chú, chưa xác thực, đã báo hết hạn) và `code_an` (code wiki bị ẩn).

## Mật khẩu quản lý (Góp ý, Code game)

Đặt (hoặc đổi) mật khẩu — lệnh hỏi mật khẩu, bạn tự gõ, không cần đăng lại máy chủ:

```powershell
npx wrangler secret put ADMIN_KEY --name petit-helper-dong-bo
```

(`--name` để chạy được ở bất kỳ thư mục nào; chỉ chạy ở **một** cửa sổ — hai cửa sổ cùng đăng nhập thì Cloudflare báo "callback does not match".)

Rồi trên web: trang Góp ý → **Quản lý** (cuối trang) → nhập mật khẩu đó. Trình duyệt nhớ mật khẩu tới khi bấm **Thoát quản lý**.
Chạy thử ở máy: tạo file `.dev.vars` (không commit) có dòng `ADMIN_KEY=mật-khẩu-thử`.

Xem góp ý ngay trong Cloudflare (cả góp ý đã ẩn):

```powershell
npx wrangler d1 execute petit-helper-dong-bo --remote --command "SELECT id, name, kind, body, hidden FROM gop_y ORDER BY id DESC LIMIT 20"
```

## Lệnh (chạy trong thư mục này)

```powershell
npm install
```

Chạy thử trên máy (cơ sở dữ liệu tạm, không đụng bản thật):

```powershell
npm run db:local
```

```powershell
npm run dev
```

Rồi ở thư mục web tạo file `.env.development.local` có dòng `VITE_SYNC_URL=http://127.0.0.1:8787` và chạy `npm run dev` của web.

Đăng bản mới lên Cloudflare (cần đăng nhập: `npx wrangler login`):

```powershell
npm run deploy
```

Xem số mã đang lưu:

```powershell
npx wrangler d1 execute petit-helper-dong-bo --remote --command "SELECT COUNT(*) FROM ma"
```

Giới hạn gói miễn phí (đủ cho web nhỏ): Worker 100.000 lượt gọi / ngày, D1 100.000 lượt ghi / ngày, 5GB.
