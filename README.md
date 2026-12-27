# Mai Đường Fashion

Website giới thiệu sản phẩm cho cửa hàng thời trang nam nữ Mai Đường Fashion, 203 Đặng Thái Thân, TP Vinh, kèm trang quản lý để cửa hàng tự cập nhật mẫu.

**[Xem trang](https://mai-duong-fashion.pages.dev)**

![Mẫu nữ, mặt tiền cửa hàng và mẫu nam](web/anh/gui-link.jpg)

## Tính năng

**Trang khách xem**
- Xem mẫu theo loại đồ, theo nam, nữ; mỗi mẫu hiện các màu có sẵn, chạm để phóng to.
- Dải mẫu nổi bật, hướng dẫn mua hàng ba bước, nhắn nhanh qua Facebook và Zalo.
- Hiện trạng thái đang mở hay đóng cửa theo giờ Việt Nam.

**Trang quản lý (`/quan-ly`)**
- Đăng một hoặc nhiều ảnh, tự thu nhỏ và xoá thông tin vị trí trong ảnh trước khi gửi.
- Đặt tên, loại đồ, màu; chọn mẫu nổi bật; ẩn hoặc xoá mẫu.
- Kéo thả để sắp xếp thứ tự, tìm theo tên, lọc theo nhóm.

## Công nghệ

- HTML, CSS và JavaScript thuần, không dùng thư viện.
- Cloudflare Pages Functions (máy chủ), D1 (danh sách mẫu, tài khoản), Workers KV (ảnh).
- Bảo mật: mật khẩu chỉ lưu dạng băm, khoá tạm khi nhập sai nhiều lần, phiên đăng nhập HttpOnly, chặn yêu cầu từ trang khác, kiểm tra định dạng và dung lượng ảnh.

## Cấu trúc

| Thư mục | Nội dung |
|---|---|
| `web/` | Trang chính, trang quản lý và ảnh đã nén |
| `functions/` | API và phần trả ảnh |
| `kho/tao-so.sql` | Cấu trúc cơ sở dữ liệu và mẫu ban đầu |
| `cong-cu/` | Tạo và đặt lại mật khẩu |
| `test/` | Bài thử API và bảo mật |
| `anh-goc/` | Ảnh gốc của cửa hàng |

Trang chính lấy danh sách mẫu ở `/api/mau`. Khi không kết nối được, trang dùng danh sách dự phòng trong `web/index.html`.

## Chạy thử

Chỉ xem trang chính: `node chay.mjs`, mở http://localhost:5190.

Chạy đủ cả trang quản lý, mở http://localhost:8788:

```sh
npx wrangler d1 execute SO --local --file kho/tao-so.sql -y
node cong-cu/tao-mat-khau.mjs "Tên"
npx wrangler pages dev --port 8788
```

Chạy bài thử: `node test/quan-ly.mjs <tên đăng nhập> <mật khẩu>`. Bài thử có phần nhập sai mật khẩu liên tục, nên sau đó máy đang thử bị khoá đăng nhập 15 phút.

## Đưa lên

Đẩy lên nhánh `main`, Cloudflare Pages tự cập nhật trang. Tạo hoặc đặt lại mật khẩu trên trang thật: thêm `--that` vào lệnh tạo mật khẩu; xoá tài khoản: thêm `--bo`.

---

Ảnh thuộc về Mai Đường Fashion, hai ảnh đầu trang là ảnh minh họa. Thiết kế và phát triển bởi [Pham Anh Tu](https://github.com/Kuro1726).
