# Giao diện web đặt ngoài (GitHub + Cloudflare Pages)

Thư mục này chứa **giao diện** của phần mềm Quy mô & Báo giảng, dạng trang tĩnh để đưa lên Cloudflare Pages
(thay cho việc nhúng trong Google Sites).
**Dữ liệu vẫn nằm ở Google Sheet. Code.gs (Apps Script) vẫn là máy chủ**: trang tĩnh gọi Code.gs qua `doPost`.

| Thư mục / tệp | Là gì |
|---|---|
| `pnh/` | Trang đã dựng sẵn của THPT Phan Ngọc Hiển — **đưa thư mục này lên Cloudflare** |
| `chung/` | Phần dùng chung: `gs-shim.js` (thay `google.script.run` bằng lệnh gửi tới Apps Script), `khoi-dong.js`, `_headers` |
| `xay_dung.py` | Dựng lại `pnh/` từ các tệp giao diện gốc ở thư mục cha (chạy mỗi khi giao diện có thay đổi) |

Trường Xuân dùng tài khoản GitHub và Cloudflare khác, nên có **kho riêng** ở thư mục `web_truongxuan/` (cạnh `web/`).
Lệnh `python web/xay_dung.py truongxuan` dựng thẳng vào đó.

## Vì sao nên dùng
- Mở nhanh hơn: không phải đi qua 2–3 lớp khung của Google Sites và Apps Script.
- **Ghi nhớ đăng nhập bền hơn.** Trong Apps Script, trang chạy trong khung `googleusercontent.com`, nên trình duyệt coi
  bộ nhớ của trang là "bên thứ ba". Ở chế độ ẩn danh, khi chặn cookie bên thứ ba, hoặc khi mở trong Zalo/Facebook,
  trình duyệt hay xóa hoặc chặn bộ nhớ này. Trên `….pages.dev`, trang là trang chính nên giữ được đăng nhập.

## Làm 1 lần

### 1. Cập nhật Apps Script
1. Dán `THPT Phan Ngọc Hiển_Code_FULL.txt` mới vào Code.gs. Bản này đã có `doPost` và `layThongTinTrangWeb`.
2. Vào **Triển khai → Quản lý bản triển khai → ✏️ (bản đang dùng) → Phiên bản: Bản mới → Triển khai**.
   - Thực thi với tư cách: **Tôi**
   - Người có quyền truy cập: **Bất kỳ ai**

   Sửa ngay bản đang dùng, không tạo bản triển khai mới, để link cũ vẫn chạy.
3. Chép link **/exec** của bản triển khai. Link có dạng `https://script.google.com/macros/s/…/exec`.

### 2. Ghi địa chỉ API vào trang
```
python web/xay_dung.py pnh --api https://script.google.com/macros/s/…/exec
```
Lệnh này chỉ nhận link `/exec` của Apps Script. Địa chỉ được ghi vào `pnh/assets/cau-hinh.js`.

### 3. Đưa lên GitHub (kho riêng tư)
1. Trên github.com: **New repository**, đặt tên ví dụ `quymo-pnh`, chọn **Private**, **không** tick tạo README.
2. Trong thư mục `web/` (đã có sẵn git):
   ```
   git remote add origin https://github.com/<tài-khoản>/quymo-pnh.git
   git push -u origin main
   ```

### 4. Bật Cloudflare Pages (miễn phí)
1. dash.cloudflare.com: **Workers & Pages → Create application → thẻ Pages → Import an existing Git repository**.
   Cho Cloudflare đọc GitHub, chọn kho `quymo-pnh`, rồi bấm **Begin setup**.
   (Tên nút có thể hơi khác theo thời điểm. Nhớ chọn **Pages**, không chọn Workers.)
2. Cài đặt dựng:
   - Production branch: **main**
   - Framework preset: **None**
   - Build command: **để trống** (nếu bắt buộc nhập thì gõ `exit 0`)
   - Build output directory: **`pnh`**
3. **Save and Deploy**. Xong sẽ có link dạng `https://quymo-pnh.pages.dev`.

### 5. Thử rồi đổi link cho giáo viên
- Mở link `pages.dev`: đăng nhập, Sổ báo giảng, Sổ đầu bài, Giám thị.
- Chạy ổn thì đổi link trong Google Sites / nhóm Zalo sang link mới. Link Apps Script cũ vẫn dùng được song song.

## Mỗi lần sửa giao diện về sau
```
python -X utf8 _kiem_thu/port.py
python -X utf8 web/xay_dung.py pnh
cd web
git add -A
git commit -m "Cập nhật giao diện"
git push
```
Dòng 1 tạo lại các tệp PNH như thường lệ. Dòng 2 dựng lại trang và giữ nguyên địa chỉ API đã ghi.
Cloudflare tự đưa bản mới lên sau khoảng 1 phút.
Sửa ở **máy chủ** (Code.gs) thì vẫn phải triển khai bản mới trong Apps Script như trước.

## An toàn
- Trang tĩnh **không chứa mật khẩu, khóa API hay dữ liệu nào**. Chỉ có giao diện và link `/exec`, mà link này vốn đã công khai.
- `doPost` chỉ nhận các lệnh có trong danh sách `API_DS`:
  - Không nhận hàm nội bộ, tức hàm có tên kết thúc bằng `_`.
  - Không nhận lệnh quản trị ngoài danh sách.
  - Lệnh nào cũng kiểm tra mã phiên đăng nhập như trên Apps Script.
- Lệnh gửi đi không kèm cookie Google (`credentials: 'omit'`).
