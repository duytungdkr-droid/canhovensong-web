# canhovensong.com

- `site/`: web dang chay. Cloudflare Pages dung thu muc nay (khong can lenh build).
- `scheduled/YYYY-MM-DD/`: bai da duyet, cho ngay dang. 8:00 sang (gio VN) moi ngay, GitHub Actions chep vao `site/` khi toi ngay, Cloudflare tu cap nhat web.
- Chi dat vao `scheduled/` nhung bai Tung da duyet.

## Kết nối Cloudflare

- Workers "steep-term-d9f5" lấy code từ nhánh `main` của kho này.
- Mỗi lần đẩy lên `main`, Cloudflare tự triển khai lại (không cần Build command).
- Cấu hình nằm trong `wrangler.jsonc`: thư mục công khai là `site/`.

## Viết bài mới

- Bài nháp nằm ở `nhap/<slug>.md`, không lên web.
- `python3 scripts/tao_bai.py kiem|xem|hen nhap/<slug>.md`: soát bài, dựng bản xem trước, hẹn giờ đăng.
- Lệnh `hen` chỉ chạy khi đầu file có dòng `duyet:`. Chỉ ghi dòng này sau khi Tùng duyệt đúng bài đó.
