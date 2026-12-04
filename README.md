# Hướng dẫn Cài đặt & Vận hành Hệ thống Khảo thí + Tra cứu Hợp nhất

**Phiên bản hợp nhất:** 2 file mã nguồn duy nhất (`Code.gs` + `index.html`) + 1 Google Sheet làm CSDL.

---

## 1. Bộ file bàn giao

1. **`Code.gs`**: Toàn bộ máy chủ Apps Script (đã gộp Khảo thí + Tra cứu + Điểm thi SMAS + Phúc khảo + Kho đề + Tổ bộ môn + `setupDatabase()` + cổng API `doPost` chống CORS cho GitHub Pages).
2. **`index.html`**: Giao diện Web App tối ưu cho máy tính, điện thoại và máy tính bảng (đã gắn sẵn link API Web App của bạn, chạy được cả trên **GitHub Pages** lẫn trực tiếp trong **Google Apps Script**).
3. **`Mau_Lich_Thi_Va_Vi_Tri_Phong.xlsx`**: File Excel mẫu chuẩn 2 sheet (`Lich_Thi` và `Vi_Tri_Phong`) để nhập nhanh vào Khảo thí.

---

## 2. Bước 1: Cài đặt CSDL & API trên Google Sheet

> **Lưu ý tài khoản Google:** Nếu dùng Gmail tổ chức bị Admin khóa quyền công khai (`Anyone`), hãy tạo bản sao Google Sheet này trên **1 tài khoản Gmail cá nhân (`@gmail.com`)** dùng riêng cho khảo thí để học sinh không bị bắt đăng nhập Google.

1. Mở file Google Sheet chính (`QUẢN LÍ ĐIỂM - PHÚC KHẢO` hoặc 1 Google Sheet trắng mới).
2. Chọn **Tiện ích mở rộng (Extensions) → Apps Script**.
3. Xóa hết các file `.gs` cũ tách lẻ (nếu có `KhaoThi.gs`, `Logic.gs`...).
4. Dán toàn bộ nội dung **`Code.gs`** vào file `Code.gs` → nhấn **Lưu (Ctrl + S)**.
5. Chọn hàm **`setupDatabase`** trên thanh công cụ Apps Script → nhấn **Chạy (Run)** và cấp quyền Google Sheets + Google Drive.
   - Hàm này tự động tạo/chuẩn hóa toàn bộ bảng, tiêu đề in đậm, đóng băng dòng đầu và độ rộng cột trên cùng 1 Google Sheet (không xóa dữ liệu cũ, không tạo sheet sao lưu rác).
6. Nhấn **Triển khai (Deploy) → Tùy chọn triển khai mới** (hoặc **Quản lý triển khai → Chỉnh sửa → Phiên bản mới** để giữ nguyên link `/exec` cũ):
   - Loại: **Ứng dụng web (Web app)**
   - Thực thi dưới tên: **Tôi (Me)**
   - Người có quyền truy cập: **Bất kỳ ai (Anyone)**
7. Mở **Tab ẩn danh (Incognito)** dán `<link_exec>?ping=1` để kiểm tra. Nếu hiện `{"ok":true,"version":"..."}` là máy chủ API đã sẵn sàng.

---

## 3. Bước 2: Chạy giao diện Web (chọn 1 trong 2 cách)

### Cách A — Đẩy lên GitHub Pages (khuyên dùng: tải nhanh, tên miền đẹp, thân thiện mobile)
1. Nếu bạn dùng link `/exec` mới, mở `index.html`, tìm dòng đầu `<script>`:
   ```js
   var API_URL = 'https://script.google.com/macros/s/.../exec';
   ```
   và thay bằng link `/exec` vừa triển khai ở Bước 1 (file gửi kèm đã điền sẵn link hiện tại của bạn).
2. Tạo repo trên GitHub → tải file **`index.html`** lên nhánh `main` (chú ý tên file chữ thường `index.html`).
3. Vào **Settings → Pages → Branch: `main` / `/ (root)` → Save**.
4. Sau khoảng 1 phút, mở đường link `https://<ten-github>.github.io/<ten-repo>/` để sử dụng.

### Cách B — Chạy trực tiếp trên Google Apps Script (không cần GitHub)
1. Trong cùng dự án Apps Script ở Bước 1, bấm dấu **`+` → HTML**, đặt tên chính xác là **`Index`** (tạo thành `Index.html`).
2. Dán toàn bộ nội dung file `index.html` vào đó → nhấn **Lưu** → **Quản lý triển khai → Chỉnh sửa → Phiên bản mới**.
3. Gửi trực tiếp đường link `/exec` cho học sinh và giáo viên.

---

## 4. Quy trình sử dụng nhanh

### A. Khảo thí & Đẩy phòng thi cho học sinh
1. Vào **🔐 Giáo viên → 🛠️ Quản trị** (nhập mã PIN, mặc định `123456` hoặc mã PIN cũ trong `CauHinh_TraCuu`).
2. Trong tab **📋 Khảo thí**:
   - Dùng thanh **🗂️ Phiên làm việc** để lưu, mở, nhân bản hoặc tạo phiên mới cho từng kỳ thi / phương án xếp phòng (dữ liệu lưu JSON trên Drive, không sinh thêm sheet).
   - Nhập **Phòng** (có cột **Vị trí**) và **Lịch thi** (có nút **⬇️ Tải mẫu Excel** và **⬆️ Nhập Excel** tương thích với `Mau_Lich_Thi_Va_Vi_Tri_Phong.xlsx`).
   - Vào **🧩 Xếp phòng**: chọn **🧩 Xếp thường** hoặc **🎯 Xếp tổ hợp** (chuẩn THPT Quốc gia, tối ưu số phòng và sĩ số cho học sinh chưa có phòng).
   - Vào **🔎 Kiểm dò nhiều môn**: xem bảng phân bổ số đề từng môn trên phòng, kiểm tra cảnh báo tách phòng và bấm **⬇️ Xuất Excel** (có cột ký nộp Ca 1 / Ca 2).
   - Bấm **🔄 Đồng bộ với Tra cứu HS** để đẩy thẳng SBD, phòng thi, vị trí phòng và lịch thi cho học sinh xem ngay.

### B. Học sinh tra cứu
- Tab **🔍 Tra cứu**: chỉ cần nhập **SBD** (hoặc bấm **🔎 Tìm SBD** theo Họ tên/Lớp) để xem ngay **Phòng thi · Vị trí phòng · Lịch thi cá nhân**; nhập thêm **Ngày sinh** để xem **Kết quả thi, Ảnh bài làm và gửi Phúc khảo**.
- Tab **🗓️ Lịch thi**: xem và in lịch thi toàn trường theo khối.

### C. Tổ bộ môn & Quản trị
- **Tổ bộ môn** (vào **🔐 Giáo viên → 🏫 Tổ bộ môn**): đăng Đề/Đáp án bằng **link hoặc tải file trực tiếp** (PDF, Word, Excel, PowerPoint, ảnh, ZIP ≤ 20MB), **🖼️ Xem ảnh bài** theo SBD/danh sách môn, nhập điểm và chấm phúc khảo kèm xem ảnh bài trực tiếp.
- **Quản trị → 📥 Nạp ảnh**: khi nạp thư mục Drive mới, mặc định thay thế toàn bộ kho Drive cũ (hoặc chọn thay theo kỳ / cùng Khối & Môn).
- **Quản trị → ⚙️ Cài đặt**: chỉnh toàn bộ thông tin web (Sở, Trường, Tiêu đề, **Logo trường 44×44px** [tải ảnh hoặc dán link, mặc định `🎓`], Màu chủ đạo, Thông báo, Địa chỉ, Hotline, Email, Chân trang), bật/tắt xem điểm/ảnh/phúc khảo, thêm cấu hình mở rộng, chạy **🗄️ Khởi tạo DB** hoặc bấm **🗑️ Xóa dữ liệu** để dọn bớt dữ liệu theo Năm học / Kỳ thi.
