# Mai Đường Fashion

Trang giới thiệu cửa hàng thời trang nam nữ Mai Đường Fashion, 203 Đặng Thái Thân, TP Vinh.

**[Xem trang](https://mai-duong-fashion.pages.dev)**

![Mẫu nữ, mặt tiền cửa hàng và mẫu nam](web/anh/gui-link.jpg)

- Xem mẫu theo loại đồ và theo nam, nữ; chạm để phóng to.
- Mẫu nổi bật: thẻ nở rộng khi chỉ vào, ba bước hỏi mua.
- Thanh menu, trạng thái đang mở hay đóng cửa.

Một file HTML, không dùng thư viện. Chạy thử: `node chay.mjs`, mở http://localhost:5190.

- `web/`: trang và ảnh đã nén. Hai ảnh đầu trang là ảnh minh họa (`bia-nu`, `bia-nam`), Mẫu nổi bật ở biến `noiBat`, dải mẫu ở `kho`, loại đồ ở `loaiDo`, cuối `web/index.html`.
- `anh-goc/`: ảnh gốc từ fanpage của cửa hàng.
- Đẩy lên nhánh `main` là Cloudflare Pages tự đưa thư mục `web/` lên link thật.

Ảnh thuộc về Mai Đường Fashion. Thiết kế và phát triển bởi [Pham Anh Tu](https://github.com/Kuro1726).

## Đăng ảnh (/quan-ly)

Anh chị tự thêm, sửa, ẩn mẫu sau khi đăng nhập, mỗi người một mật khẩu do máy tạo. Trang chính lấy danh sách ở `/api/mau`; không lấy được thì dùng danh sách dự phòng trong `web/index.html`.

- `functions/`: máy chủ. `kho/tao-so.sql`: tạo sổ mẫu và chép các mẫu có sẵn. Danh sách ở Cloudflare D1, ảnh ở Workers KV.
- Chạy thử: `npx wrangler d1 execute SO --local --file kho/tao-so.sql -y`, rồi `npx wrangler pages dev --port 8788`.
- Tạo mật khẩu, hoặc tạo lại khi quên: `node cong-cu/tao-mat-khau.mjs "Tên"` (chạy thử), thêm `--that` cho trang thật, thêm `--bo` để xoá tài khoản.
- Bài thử: `node test/quan-ly.mjs <tên> <mật khẩu>`. Chạy xong máy đang thử bị khoá đăng nhập 15 phút, vì có bài gõ sai dồn dập.
