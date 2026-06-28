/* توابع کمکی عمومی */
(function (global) {
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
  }

  /** فرمت عدد به تومان با جداکننده هزارگان، فارسی یا لاتین */
  function fmtToman(n, opts) {
    opts = opts || {};
    if (n === null || n === undefined || isNaN(n)) n = 0;
    var neg = n < 0;
    n = Math.round(Math.abs(n));
    var s = n.toLocaleString('en-US');
    if (opts.persianDigits) s = toPersianDigits(s);
    return (neg ? '-' : '') + s + (opts.unit !== false ? ' ' + (opts.unit || 'تومان') : '');
  }

  function fmtNum(n) {
    if (n === null || n === undefined || isNaN(n)) n = 0;
    return Math.round(n).toLocaleString('en-US');
  }

  function fmtCompact(n) {
    n = Number(n) || 0;
    var sign = n < 0 ? '-' : '';
    n = Math.abs(n);
    if (n >= 1e9) return sign + (n / 1e9).toFixed(1).replace(/\.0$/, '') + ' میلیارد';
    if (n >= 1e6) return sign + (n / 1e6).toFixed(1).replace(/\.0$/, '') + ' میلیون';
    if (n >= 1e3) return sign + (n / 1e3).toFixed(0) + ' هزار';
    return sign + n.toString();
  }

  var persianDigitsMap = { '0': '۰', '1': '۱', '2': '۲', '3': '۳', '4': '۴', '5': '۵', '6': '۶', '7': '۷', '8': '۸', '9': '۹' };
  function toPersianDigits(s) {
    return String(s).replace(/[0-9]/g, function (d) { return persianDigitsMap[d]; });
  }

  function debounce(fn, ms) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, ms);
    };
  }

  function escapeHtml(s) {
    if (s === null || s === undefined) return '';
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function monthKey(iso) {
    if (!iso) return '';
    return iso.slice(0, 7); // YYYY-MM
  }

  function sum(arr, fn) {
    return arr.reduce(function (acc, x) { return acc + (fn ? fn(x) : x); }, 0);
  }

  function groupBy(arr, fn) {
    var out = {};
    arr.forEach(function (x) {
      var k = fn(x);
      (out[k] = out[k] || []).push(x);
    });
    return out;
  }

  function toast(msg, type) {
    var el = document.createElement('div');
    el.className = 'toast toast-' + (type || 'info');
    el.textContent = msg;
    document.getElementById('toast-root').appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 300);
    }, 3200);
  }

  function fileToText(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = reject;
      r.readAsText(file, 'UTF-8');
    });
  }
  function fileToArrayBuffer(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(r.result); };
      r.onerror = reject;
      r.readAsArrayBuffer(file);
    });
  }

  global.Utils = {
    uid: uid, fmtToman: fmtToman, fmtNum: fmtNum, fmtCompact: fmtCompact,
    toPersianDigits: toPersianDigits, debounce: debounce, escapeHtml: escapeHtml,
    monthKey: monthKey, sum: sum, groupBy: groupBy, toast: toast,
    fileToText: fileToText, fileToArrayBuffer: fileToArrayBuffer
  };
})(window);
