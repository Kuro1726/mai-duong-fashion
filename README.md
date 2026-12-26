# Mai Đường Fashion

Trang giới thiệu cửa hàng thời trang nam nữ Mai Đường Fashion, 203 Đặng Thái Thân, TP Vinh.

**[Xem trang](https://mai-duong-fashion.pages.dev)**

![Mẫu nữ, mặt tiền cửa hàng và mẫu nam](web/anh/gui-link.jpg)

- Xem mẫu theo loại đồ và theo nam, nữ; chạm để phóng to.
- Dải món mùa lạnh co giãn, hỏi đáp dạng khung chat.
- Thanh menu, ảnh cửa hàng mở ra khi cuộn tới, trạng thái đang mở hay đóng cửa.

Một file HTML, không dùng thư viện. Chạy thử: `node chay.mjs`, mở http://localhost:5190.

- `web/`: trang và ảnh đã nén. Mẫu đầu trang ở biến `mau`, dải mẫu ở `kho`, loại đồ ở `loaiDo`, cuối `web/index.html`.
- `anh-goc/`: ảnh gốc từ fanpage của cửa hàng.
- Đẩy lên nhánh `main` là Cloudflare Pages tự đưa thư mục `web/` lên link thật. `chuyen-huong.js` và `wrangler.jsonc` chỉ để link cũ (workers.dev) chuyển sang link mới.

Ảnh thuộc về Mai Đường Fashion. Thiết kế và phát triển bởi [Pham Anh Tu](https://github.com/Kuro1726).
