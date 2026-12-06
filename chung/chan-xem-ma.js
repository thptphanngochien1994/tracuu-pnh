/* ============ CHẶN CÁC CÁCH XEM MÃ NGUỒN THÔNG THƯỜNG (chỉ trang tĩnh trên Cloudflare) — 2026-11-28 ============
   Chặn: Ctrl+U (xem nguồn), Ctrl+S (lưu trang), F12 / Ctrl+Shift+I, J, C (công cụ nhà phát triển), Cmd+Option+U/I/J/C (máy Mac),
   chuột phải (trừ trong ô nhập chữ — vẫn dán/sửa chính tả được).
   KHÔNG chặn: Ctrl+C, Ctrl+V, Ctrl+P (in phiếu), Ctrl+F, Ctrl+Z, gõ chữ, chọn chữ.
   Lưu ý: đây chỉ là rào chắn với người dùng bình thường. Trình duyệt phải tải mã về mới chạy được trang, nên người rành
   vẫn xem được (gõ view-source: trước địa chỉ, mở công cụ từ menu trình duyệt). Dữ liệu, mật khẩu và mọi xử lý vẫn nằm ở
   Code.gs trên máy chủ Google — không có trong mã trang. */
(function () {
  'use strict';
  function laOGo(t) {
    try { return !!(t && t.closest && t.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')); }
    catch (e) { return false; }
  }
  function phim(e) {
    var k = String(e.key || '').toLowerCase(), m = String(e.code || '');
    return function (chu) { return k === chu || m === 'Key' + chu.toUpperCase(); };
  }
  function nenChan(e) {
    var la = phim(e), ctrl = !!(e.ctrlKey || e.metaKey);
    if (e.key === 'F12' || e.code === 'F12') return true;
    if (ctrl && !e.shiftKey && !e.altKey && (la('u') || la('s'))) return true;                  // xem nguồn / lưu trang
    if (ctrl && e.shiftKey && !e.altKey && (la('i') || la('j') || la('c'))) return true;        // công cụ nhà phát triển
    if (e.metaKey && e.altKey && (la('u') || la('i') || la('j') || la('c'))) return true;       // máy Mac
    return false;
  }
  document.addEventListener('keydown', function (e) { if (nenChan(e)) e.preventDefault(); }, true);
  document.addEventListener('contextmenu', function (e) { if (!laOGo(e.target)) e.preventDefault(); }, true);
  window.QM_CHAN_XEM_MA = { nenChan: nenChan, laOGo: laOGo };   // để kiểm thử
})();
