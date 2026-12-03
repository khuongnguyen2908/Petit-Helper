# Máy chủ đồng bộ "Đã có"

Cloudflare Worker + cơ sở dữ liệu D1 (gói miễn phí), tài khoản Cloudflare của Khương.
Web gọi tới: https://petit-helper-dong-bo.khuongnguyen2908.workers.dev (ghi trong `src/lib/dong-bo.ts`, `SYNC_URL`).

- Không tài khoản, không email: mỗi người giữ một mã 12 ký tự; ai có mã thì đọc / ghi danh sách của mã đó.
- API: `POST /v1/ma`, `GET /v1/ma/:mã`, `PUT /v1/ma/:mã` — mô tả ở đầu `src/index.js`.
- Chỉ web `https://khuongnguyen2908.github.io` (và localhost để chạy thử) được gọi từ trình duyệt (`ALLOWED_ORIGINS` trong `wrangler.toml`).
- Bảng `ma` (`schema.sql`): mã, danh sách món (JSON), giờ sửa, giờ tạo.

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
