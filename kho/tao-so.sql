-- bam là dấu vân của mật khẩu, không dịch ngược ra mật khẩu được
CREATE TABLE IF NOT EXISTS tai_khoan (dn TEXT PRIMARY KEY, ten TEXT NOT NULL, muoi TEXT NOT NULL, bam TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS phien (ma TEXT PRIMARY KEY, dn TEXT NOT NULL, het INTEGER NOT NULL);
-- đếm số lần gõ sai theo mạng, tự xoá sau 15 phút
CREATE TABLE IF NOT EXISTS thu (mang TEXT PRIMARY KEY, dem INTEGER NOT NULL, het INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS mau (
  id TEXT PRIMARY KEY, anh TEXT NOT NULL, ten TEXT NOT NULL, nhom TEXT NOT NULL, loai TEXT NOT NULL DEFAULT '', sac TEXT NOT NULL DEFAULT '',
  nb INTEGER NOT NULL DEFAULT 0, an INTEGER NOT NULL DEFAULT 0, tt INTEGER NOT NULL, ai TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS mau_hien ON mau (an, tt DESC);
-- Các mẫu có sẵn trên trang. tt càng lớn càng đứng trước
INSERT OR IGNORE INTO mau (id, anh, ten, nhom, loai, sac, nb, tt) VALUES
  ('nu-7', 'anh/nu-7.webp', 'Áo len kẻ ngang, chân váy dài', 'nu', 'len vay', 'nau', 1, 1000),
  ('phao-3', 'anh/phao-3.webp', 'Áo phao lông vũ có mũ', 'nam', 'khoac', 'den', 1, 999),
  ('nu-8', 'anh/nu-8.webp', 'Áo cổ hoa hồng, quần âu đen', 'nu', 'somi', 'hong', 1, 998),
  ('polo-2', 'anh/polo-2.webp', 'Polo nỉ đỏ rượu', 'nam', 'polo', 'ruou', 1, 997),
  ('nu-3', 'anh/nu-3.webp', 'Áo len viền xanh, chân váy kẻ', 'nu', 'len vay', '', 1, 996),
  ('nu-6', 'anh/nu-6.webp', 'Áo len kẻ, khăn khoác vai, chân váy dài', 'nu', 'len vay', 'nau', 0, 995),
  ('phao-1', 'anh/phao-1.webp', 'Áo phao lông vũ cổ đứng', 'nam', 'khoac', 'ghi', 0, 994),
  ('polo-3', 'anh/polo-3.webp', 'Polo nỉ rêu đậm', 'nam', 'polo', 'reu', 0, 993),
  ('nu-1', 'anh/nu-1.webp', 'Áo phao nhẹ màu đen', 'nu', 'khoac', 'den', 0, 992),
  ('len-2', 'anh/len-2.webp', 'Áo nỉ cổ tròn đỏ rượu', 'nam', 'len', 'ruou', 0, 991),
  ('nu-4', 'anh/nu-4.webp', 'Bộ đồ len màu ghi', 'nu', 'len', 'ghi', 0, 990),
  ('somi-3', 'anh/somi-3.webp', 'Sơ mi kẻ ô', 'nam', 'somi', 'hoatiet', 0, 989),
  ('trong-3', 'anh/trong-3.webp', 'Áo khoác dạ, đủ màu', 'nu', 'khoac', '', 0, 988),
  ('nu-2', 'anh/nu-2.webp', 'Áo len ghi, chân váy kẻ', 'nu', 'len vay', 'ghi', 0, 987),
  ('somi-2', 'anh/somi-2.webp', 'Sơ mi đen', 'nam', 'somi', 'den', 0, 986),
  ('nu-5', 'anh/nu-5.webp', 'Áo len kẻ, chân váy xoè', 'nu', 'len vay', '', 0, 985),
  ('phao-2', 'anh/phao-2.webp', 'Áo phao lông vũ cổ đứng, màu ghi', 'nam', 'khoac', 'ghi', 0, 984),
  ('polo-1', 'anh/polo-1.webp', 'Polo nỉ tím than', 'nam', 'polo', 'than', 0, 983),
  ('len-1', 'anh/len-1.webp', 'Áo nỉ cổ tròn tím than', 'nam', 'len', 'than', 0, 982),
  ('somi-1', 'anh/somi-1.webp', 'Sơ mi kẻ ô màu ghi', 'nam', 'somi', 'ghi hoatiet', 0, 981),
  ('len-3', 'anh/len-3.webp', 'Áo nỉ cổ tròn đen', 'nam', 'len', 'den', 0, 980);
