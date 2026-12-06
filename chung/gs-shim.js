/* ============ GIẢ LẬP google.script.run CHO GIAO DIỆN ĐẶT NGOÀI (GitHub + Cloudflare Pages) — 2026-11-27 ============
   Giao diện cũ gọi máy chủ bằng google.script.run (chỉ có khi trang chạy trên Apps Script). Ở trang tĩnh, tệp này dựng lại
   đúng cách gọi đó: google.script.run.withSuccessHandler(…).withFailureHandler(…).tenLenh(…) → fetch POST {fn, args}
   tới API Apps Script (doPost, địa chỉ /exec trong assets/cau-hinh.js) → {ok:1, kq} gọi hàm thành công, {ok:0, loi} gọi hàm lỗi.
   Mã giao diện không phải sửa; dữ liệu vẫn ở Google Sheet. Link về chính web app Apps Script (…/exec?page=…) đổi sang trang tĩnh tương ứng. */
(function () {
  'use strict';
  var API = String(window.QM_API || '').trim();
  var mId = /\/s\/([A-Za-z0-9_-]{20,})\/(?:exec|dev)\b/.exec(API), ID = mId ? mId[1] : '';
  var TRANG = { giamthi: 'giamthi.html', sodaubai: 'sodaubai.html', hocsinh: 'hocsinh.html' };
  function doiLink(s) {   // …/s/<ID>/exec?page=giamthi&code=… → giamthi.html?code=… (cùng trang web này)
    if (!ID || s.indexOf('/s/' + ID + '/') < 0 || !/\/(?:exec|dev)(?:\?|#|$)/.test(s)) return s;
    try {
      var u = new URL(s), ra = new URL(TRANG[u.searchParams.get('page') || ''] || 'index.html', location.href);
      u.searchParams.forEach(function (v, k) { if (k !== 'page') ra.searchParams.set(k, v); });
      return ra.href;
    } catch (e) { return s; }
  }
  function doiHet(x, tang) {   // đi qua kết quả (tối đa 5 tầng) đổi các link web app
    if (typeof x === 'string') return x.indexOf('/macros/') >= 0 ? doiLink(x) : x;
    if (!x || typeof x !== 'object' || tang > 5) return x;
    if (Array.isArray(x)) { for (var i = 0; i < x.length; i++) x[i] = doiHet(x[i], tang + 1); return x; }
    for (var k in x) if (Object.prototype.hasOwnProperty.call(x, k)) x[k] = doiHet(x[k], tang + 1);
    return x;
  }
  function baoLoi(loi, e, nguoi) { setTimeout(function () { if (typeof loi === 'function') loi(e, nguoi); else console.error(e); }, 0); }
  function goi(fn, args, ok, loi, nguoi) {
    if (!API) { baoLoi(loi, new Error('Chưa cấu hình địa chỉ máy chủ: dán link /exec của Apps Script vào assets/cau-hinh.js (QM_API).'), nguoi); return; }
    var body;
    try { body = JSON.stringify({ fn: fn, args: args }); } catch (e) { baoLoi(loi, e, nguoi); return; }
    // Content-Type mặc định (text/plain) → trình duyệt không hỏi trước (CORS preflight); Apps Script trả qua chuyển hướng, fetch tự theo.
    fetch(API, { method: 'POST', body: body, redirect: 'follow', credentials: 'omit', cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('NetworkError: HTTP ' + r.status); return r.text(); })
      .then(function (t) {
        var d = null;
        try { d = JSON.parse(t); } catch (x) {
          baoLoi(loi, new Error('Máy chủ trả về không đúng dạng — bản triển khai Apps Script chưa có doPost (chép Code mới rồi triển khai phiên bản mới) hoặc chưa để "Bất kỳ ai".'), nguoi);
          return;
        }
        if (d && d.ok === 1) { var kq = doiHet(d.kq, 0); setTimeout(function () { if (typeof ok === 'function') ok(kq, nguoi); }, 0); return; }
        baoLoi(loi, new Error((d && d.loi) || 'Lỗi máy chủ.'), nguoi);
      }, function (e) {
        var m = String(e && e.message ? e.message : e);
        baoLoi(loi, new Error(/^NetworkError/.test(m) ? m : 'NetworkError: ' + m), nguoi);
      });
  }
  function runner(ok, loi, nguoi) {
    return new Proxy({}, {
      get: function (t, k) {
        if (k === 'withSuccessHandler') return function (f) { return runner(f, loi, nguoi); };
        if (k === 'withFailureHandler') return function (f) { return runner(ok, f, nguoi); };
        if (k === 'withUserObject') return function (u) { return runner(ok, loi, u); };
        if (typeof k !== 'string' || k === 'then') return undefined;
        return function () { goi(k, Array.prototype.slice.call(arguments), ok, loi, nguoi); };
      }
    });
  }
  window.google = window.google || {};
  window.google.script = window.google.script || {};
  Object.defineProperty(window.google.script, 'run', { get: function () { return runner(null, null, null); }, configurable: true });
})();
