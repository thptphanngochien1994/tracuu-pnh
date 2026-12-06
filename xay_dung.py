# Dựng giao diện TĨNH (đưa lên GitHub + Cloudflare Pages) từ các trang Apps Script hiện có — 2026-11-27
#   python xay_dung.py pnh                                    → dựng web/pnh/ (giữ địa chỉ API đang có trong pnh/assets/cau-hinh.js)
#   python xay_dung.py pnh --api https://script.google.com/macros/s/…/exec   → đặt địa chỉ API (link /exec của Apps Script)
#   python xay_dung.py truongxuan …                           → web_truongxuan/truongxuan/ (KHO GIT RIÊNG của Trường Xuân, tài khoản khác — 2026-11-28)
#   thêm  --ra <thư mục>                                      → dựng ra chỗ khác (thử trên máy)
# Nguồn: thư mục dự án (cha của web/): trang chính của trường + html1 (Giám thị), html2 (Sổ đầu bài), html3 (Học sinh chụp ảnh).
# Trang tĩnh = trang cũ y nguyên, chỉ khác: bỏ phần Apps Script tự chèn (<? … ?>); các <script> chạy sau khi lấy xong thông tin trang
# (assets/khoi-dong.js); google.script.run gửi tới API Apps Script (assets/gs-shim.js). Dữ liệu vẫn ở Google Sheet.
import io, os, re, sys, json, shutil

DAY = os.path.dirname(os.path.abspath(__file__))
GOC = os.path.dirname(DAY)
TRUONG = {
    "pnh": {"index": "THPT Phan Ngọc Hiển_Index_FULL.txt", "ten": "THPT Phan Ngọc Hiển",
            "ra": os.path.join(DAY, "pnh")},
    # Trường Xuân dùng tài khoản GitHub/Cloudflare KHÁC → dựng vào kho git riêng (thư mục web_truongxuan cạnh web/)
    "truongxuan": {"index": "Index.txt", "ten": "THCS&THPT Trường Xuân",
                   "ra": os.path.join(GOC, "web_truongxuan", "truongxuan")},
}
TRANG = [("index", None, "index.html"), ("giamthi", "html1.txt", "giamthi.html"),
         ("sodaubai", "html2.txt", "sodaubai.html"), ("hocsinh", "html3.txt", "hocsinh.html")]
MO = ('<div id="qmMo" style="font:15px system-ui,\'Segoe UI\',Arial,sans-serif;color:#475569;text-align:center;'
      'padding:40px 16px">Đang mở…</div>')


def dung_trang(src, trang):
    s = src.replace("\r\n", "\n")
    # 1) tiêu đề có chèn tên trường → tiêu đề cố định (khoi-dong.js đổi lại theo máy chủ)
    s = re.sub(r"<title>([^<]*?)<\?=[\s\S]*?\?></title>", lambda m: "<title>" + m.group(1) + "</title>", s)
    # 2) thẻ script chỉ để Apps Script chèn giá trị (window.X=<?!= … ?>;…) → bỏ (khoi-dong.js đặt lại các giá trị đó)
    s = re.sub(r"(?m)^<script>(?:window\.[A-Z_]+=<\?!=[\s\S]*?\?>;)+</script>\n", "", s)
    # 3) chữ chèn trong thân trang (tên trường) → ô trống, khoi-dong.js điền
    s = re.sub(r"<\?=[\s\S]*?\?>", "<span data-ten-truong></span>", s)
    if "<?" in s:
        raise SystemExit("Còn phần Apps Script chèn (<?…?>) chưa xử lý trong trang " + trang)
    # 4) đánh dấu trang + nạp địa chỉ API / giả lập google.script.run trước mọi mã của trang
    s, n = re.subn(r'<html lang="vi">', '<html lang="vi" data-trang="%s">' % trang, s, count=1)
    if n != 1:
        raise SystemExit('Không thấy <html lang="vi"> trong trang ' + trang)
    s, n = re.subn(r'<meta charset="utf-8">',
                   '<meta charset="utf-8"><script src="assets/cau-hinh.js"></script><script src="assets/gs-shim.js"></script>'
                   '<script src="assets/chan-xem-ma.js"></script>', s, count=1)
    if n != 1:
        raise SystemExit('Không thấy <meta charset="utf-8"> trong trang ' + trang)
    # 5) mọi <script> của trang (đầu dòng) → chờ khoi-dong.js chạy sau khi có thông tin trang
    s, n = re.subn(r"(?m)^<script>", '<script type="text/qm-cho">', s)
    if n < 1:
        raise SystemExit("Không thấy <script> nào trong trang " + trang)
    # 6) dòng "Đang mở…" + khoi-dong.js cuối trang
    s, n = re.subn(r"<body([^>]*)>", lambda m: "<body" + m.group(1) + ">" + MO, s, count=1)
    if n != 1:
        raise SystemExit("Không thấy <body> trong trang " + trang)
    i = s.rfind("</body>")
    if i < 0:
        raise SystemExit("Không thấy </body> trong trang " + trang)
    return s[:i] + '<script src="assets/khoi-dong.js"></script>\n' + s[i:]


def api_cu(ch):
    if not os.path.exists(ch):
        return ""
    m = re.search(r'window\.QM_API\s*=\s*("(?:[^"\\]|\\.)*")', io.open(ch, encoding="utf-8").read())
    return json.loads(m.group(1)) if m else ""


def main():
    a = sys.argv[1:]
    if not a or a[0] not in TRUONG:
        raise SystemExit("Dùng: python xay_dung.py " + "|".join(TRUONG) + " [--api <link /exec>] [--ra <thư mục>]")
    tr = a[0]
    ra = os.path.abspath(a[a.index("--ra") + 1]) if "--ra" in a else TRUONG[tr]["ra"]
    ch = os.path.join(ra, "assets", "cau-hinh.js")
    api = a[a.index("--api") + 1].strip() if "--api" in a else api_cu(ch)
    if api and not (re.match(r"^https://script\.google\.com/macros/(a/[^/]+/)?s/[A-Za-z0-9_-]+/exec$", api)
                    or re.match(r"^http://127\.0\.0\.1:\d+/", api)):
        raise SystemExit("Địa chỉ API phải là link web app dạng https://script.google.com/macros/s/…/exec")
    os.makedirs(os.path.join(ra, "assets"), exist_ok=True)
    for trang, tep, ten in TRANG:
        src = io.open(os.path.join(GOC, tep or TRUONG[tr]["index"]), encoding="utf-8").read()
        io.open(os.path.join(ra, ten), "w", encoding="utf-8", newline="\n").write(dung_trang(src, trang))
    for f in ("gs-shim.js", "khoi-dong.js", "chan-xem-ma.js"):   # chan-xem-ma.js: chặn Ctrl+U / F12 / chuột phải — 2026-11-28
        shutil.copyfile(os.path.join(DAY, "chung", f), os.path.join(ra, "assets", f))
    shutil.copyfile(os.path.join(DAY, "chung", "_headers"), os.path.join(ra, "_headers"))
    io.open(ch, "w", encoding="utf-8", newline="\n").write(
        "/* " + TRUONG[tr]["ten"] + " — địa chỉ API = link /exec của bản triển khai Apps Script "
        "(Thực thi với tư cách: Tôi · Người có quyền truy cập: Bất kỳ ai). */\n"
        "window.QM_API = " + json.dumps(api) + ";\nwindow.QM_TRUONG = " + json.dumps(tr) + ";\n")
    print("Đã dựng", ra, "| API:", api or "(CHƯA CÓ — chạy lại với --api <link /exec> hoặc dán vào assets/cau-hinh.js)")


if __name__ == "__main__":
    main()
