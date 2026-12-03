-- Bảng lưu "Đã có" theo mã đồng bộ (không có thông tin cá nhân).
CREATE TABLE IF NOT EXISTS ma (
  code       TEXT PRIMARY KEY,   -- 12 ký tự, xem src/index.js
  items      TEXT NOT NULL,      -- JSON: ["noi-that:Floradise Arch", ...]
  updated_at INTEGER NOT NULL,   -- ms
  created_at INTEGER NOT NULL
);

-- Góp ý công khai (trang #/gop-y). Không lưu IP thật: ip_hash là mã băm (SHA-256 IP + khoá bí mật), chỉ dùng để giới hạn số lần gửi.
CREATE TABLE IF NOT EXISTS gop_y (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,      -- tên người gửi tự điền (≤ 30 ký tự)
  kind       TEXT NOT NULL,      -- gop-y | loi | du-lieu | khac
  body       TEXT NOT NULL,      -- ≤ 2000 ký tự, chữ thường
  about      TEXT,               -- món liên quan, dạng "noi-that/Floradise Arch" (nút "Báo dữ liệu sai")
  created_at INTEGER NOT NULL,   -- ms
  ip_hash    TEXT NOT NULL,
  hidden     INTEGER NOT NULL DEFAULT 0,  -- 1 = người làm web đã ẩn
  reply      TEXT,               -- trả lời của người làm web
  reply_at   INTEGER
);
CREATE INDEX IF NOT EXISTS gop_y_ip ON gop_y (ip_hash, created_at);

-- Code game ghi tay (trang #/code) — người làm web thêm bằng mật khẩu quản lý. Xem src/code-tay.js.
CREATE TABLE IF NOT EXISTS code_tay (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  code       TEXT NOT NULL UNIQUE,
  rewards    TEXT,               -- "Lucasprout*60; Mora*10000"
  server     TEXT NOT NULL DEFAULT '',  -- '' chưa rõ | A | G | NA | EU | SEA | CN | SAR
  expires    TEXT,               -- YYYY-MM-DD (hết hạn 23:59 giờ Việt Nam)
  source     TEXT,
  notes      TEXT,
  unverified INTEGER NOT NULL DEFAULT 1,  -- 1 = chưa xác thực
  expired    INTEGER NOT NULL DEFAULT 0,  -- 1 = quản lý báo hết hạn
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
-- Code lấy từ wiki mà người làm web ẩn đi (wiki ghi sai…)
CREATE TABLE IF NOT EXISTS code_an (
  code       TEXT PRIMARY KEY,
  created_at INTEGER NOT NULL
);
