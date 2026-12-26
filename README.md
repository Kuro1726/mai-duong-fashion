# Mai Đường Fashion

Trang giới thiệu cửa hàng thời trang nam nữ Mai Đường Fashion, 203 Đặng Thái Thân, TP Vinh.

**[Xem trang](https://mai-duong-fashion.anhtupham17-work.workers.dev)**

![Mẫu nữ, mặt tiền cửa hàng và mẫu nam](web/anh/gui-link.jpg)

- Xem mẫu theo loại đồ và theo nam, nữ; chạm để phóng to.
- Dải món mùa lạnh co giãn, lời khách trên mác áo lật được, chuyện cửa hàng theo ba chặng, hỏi đáp dạng khung chat.
- Thanh menu, ảnh cửa hàng mở ra khi cuộn tới, trạng thái đang mở hay đóng cửa.

Một file HTML, không dùng thư viện. Chạy thử: `node chay.mjs`, mở http://localhost:5190.

- `web/`: trang và ảnh đã nén. Mẫu đầu trang ở biến `mau`, dải mẫu ở `kho`, loại đồ ở `loaiDo`, lời khách ở `loiKhen` (cột cuối `true` là lời mẫu), cuối `web/index.html`.
- `anh-goc/`: ảnh gốc từ fanpage của cửa hàng.
- Đẩy lên nhánh `main` là Cloudflare tự đưa lên link thật (cấu hình trong `wrangler.jsonc`).

Ảnh thuộc về Mai Đường Fashion. Thiết kế và phát triển bởi [Pham Anh Tu](https://github.com/Kuro1726).
