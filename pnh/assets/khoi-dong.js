/* ============ KHỞI ĐỘNG TRANG TĨNH — 2026-11-27 ============
   Trên Apps Script, máy chủ chèn sẵn vào trang: cấu hình (CAUHINH), tên trường, tên hệ thống, tiêu đề, mã vào thẳng (?code=).
   Ở trang tĩnh: lấy các giá trị đó qua API layThongTinTrangWeb — lần sau lấy NGAY từ bộ nhớ máy rồi cập nhật ở nền —
   xong mới chạy mã của trang (các <script type="text/qm-cho">) đúng thứ tự cũ, rồi gọi window.onload như khi mở trên Apps Script. */
(function () {
  'use strict';
  var TRANG = document.documentElement.getAttribute('data-trang') || 'index';
  var KHOA = 'QMWEB_' + TRANG, code = '', daChay = false, cu = null;
  try { code = new URLSearchParams(location.search).get('code') || ''; } catch (e) {}
  try { cu = JSON.parse(localStorage.getItem(KHOA) || 'null'); } catch (e) { cu = null; }
  function chay(info) {
    if (daChay) return; daChay = true;
    info = info || {};
    window.CAUHINH = info.cauHinh || null;
    window.TEN_TRUONG = info.tenTruong || '';
    window.TEN_HE_THONG = info.tenHeThong || '';
    window.AUTO_TOKEN = info.autoToken || '';
    if (info.tieuDe) document.title = info.tieuDe;
    [].forEach.call(document.querySelectorAll('[data-ten-truong]'), function (e) { e.textContent = info.tenTruong || ''; });
    if (code) { try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {} }   // mã vào thẳng chỉ dùng 1 lần → bỏ khỏi thanh địa chỉ
    var mo = document.getElementById('qmMo'); if (mo && mo.parentNode) mo.parentNode.removeChild(mo);
    [].slice.call(document.querySelectorAll('script[type="text/qm-cho"]')).forEach(function (s) {
      var n = document.createElement('script'); n.text = s.textContent; s.parentNode.replaceChild(n, s);
    });
    if (document.readyState === 'complete' && typeof window.onload === 'function') {   // đã qua lúc trang tải xong → tự gọi như Apps Script
      try { window.onload(new Event('load')); } catch (e) { setTimeout(function () { throw e; }, 0); }
    }
  }
  if (cu && !code) chay(cu);   // đã mở trang này trên máy → vào ngay bằng thông tin lần trước
  google.script.run.withSuccessHandler(function (info) {
    if (info && info.ok !== false) {
      var luu = {}; Object.keys(info).forEach(function (k) { if (k !== 'autoToken') luu[k] = info[k]; });
      try { localStorage.setItem(KHOA, JSON.stringify(luu)); } catch (e) {}
      chay(info);
    } else chay(cu || {});
  }).withFailureHandler(function (e) {
    if (!daChay && !cu) { var mo = document.getElementById('qmMo'); if (mo) mo.textContent = 'Chưa kết nối được máy chủ: ' + (e && e.message ? e.message : e); }
    setTimeout(function () { chay(cu || {}); }, cu ? 0 : 1500);
  }).layThongTinTrangWeb(TRANG, code);
})();
