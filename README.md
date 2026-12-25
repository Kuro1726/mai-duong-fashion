# Mai Đường Fashion - landing page

Trang giới thiệu cửa hàng gia đình, 203 Đặng Thái Thân, TP Vinh. Chạy thử: `node chay.mjs`, mở http://localhost:5190.

- `web/`: trang và ảnh đã nén. Mẫu hai bên đầu trang ở biến `mau`, dải mẫu ở biến `kho`, cuối `web/index.html`.
- Link thật (demo cho bố mẹ xem, lên 26/12/2026, user cho phép lần đó; lần sau vẫn hỏi): https://mai-duong-fashion.anhtupham17-work.workers.dev. Đưa lên bằng `wrangler deploy` (cấu hình `wrangler.jsonc`, chỉ thư mục `web/`). `web/_headers` đang chặn Google; mở bán thật thì bỏ dòng `noindex`.
- Bản xem thử riêng tư: https://claude.ai/artifact/2cqWKGN2XdaWabNTPHg9ym (đang là demo cho bố mẹ user xem, ưu tiên đẹp và cuốn).
- `anh-goc/`: 19 ảnh tải từ fanpage 26/12/2026 (link hết hạn nên giữ lại).

Đã chốt: nút chính là nhắn Facebook/Zalo; không ghi giá; nam nữ ngang nhau; Zalo 091 235 18 68; mở cửa 7h30 đến 21h00.

Ảnh `cua-hang-1` có em bé ở quầy nên cắt bỏ phần đó; `cua-hang-4` có mặt khách nên chưa dùng. Bài áo phao nam là từ 1/2024, cần hỏi còn hàng không.

Trước khi quảng bá cho khách: thay ảnh có chữ mờ "Shop Mai Đường" bằng ảnh gốc; hỏi lại số hotline (bài đăng ghi 0914 485 495 và 0967 387 873, khác số ở mục giới thiệu).

Mẫu tham khảo: toteme.com, hai ảnh lớn cạnh nhau, chữ rất ít, nhìn là biết có nam và nữ.

## Các đoạn của trang (26/12/2026)
Đầu trang, dải mẫu (6 mẫu rồi "Xem cả"), phối đồ đôi theo dịp (biến `dip`), cuộn bước vào và dạo cửa hàng, phần hẹn gặp, chân trang. Quyền riêng tư ở `web/rieng-tu.html`; gắn thêm công cụ đo lượt xem thì phải sửa trang đó.
