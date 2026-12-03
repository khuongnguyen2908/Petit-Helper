-- Bảng lưu "Đã có" theo mã đồng bộ (không có thông tin cá nhân).
CREATE TABLE IF NOT EXISTS ma (
  code       TEXT PRIMARY KEY,   -- 12 ký tự, xem src/index.js
  items      TEXT NOT NULL,      -- JSON: ["noi-that:Floradise Arch", ...]
  updated_at INTEGER NOT NULL,   -- ms
  created_at INTEGER NOT NULL
);
