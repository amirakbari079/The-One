/* تبدیل تاریخ شمسی <-> میلادی — بدون نیاز به کتابخونه خارجی */
(function (global) {
  function div(a, b) { return ~~(a / b); }

  function jalCal(jy) {
    var breaks = [-61,9,38,199,426,686,756,818,1111,1181,1210,1635,2060,2097,2192,2262,2324,2394,2456,3178];
    var bl = breaks.length, gy = jy + 621, leapJ = -14, jp = breaks[0], jm, jump, leap, n, i;
    if (jy < jp || jy >= breaks[bl - 1]) throw new Error('Invalid Jalali year ' + jy);
    for (i = 1; i < bl; i += 1) {
      jm = breaks[i];
      jump = jm - jp;
      if (jy < jm) break;
      leapJ += div(jump, 33) * 8 + div(jump % 33, 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ += div(n, 33) * 8 + div((n % 33) + 3, 4);
    if ((jump % 33) === 4 && jump - n === 4) leapJ += 1;
    leap = (((leapJ + 4) % 33) % 4 === 0) ? 0 : 1;
    return { leap: leap, gy: gy };
  }

  function isLeapGregorian(gy) {
    return (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0;
  }

  function g2d(gy, gm, gd) {
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
      div(153 * ((gm + 9) % 12) + 2, 5) + gd - 34840408;
    d = d - div(div(gy + div(gm - 8, 6) + 100100, 100) * 3, 4) + 752;
    return d;
  }

  function d2g(jdn) {
    var j, i, gd, gm, gy;
    j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    i = div(j % 1461, 4) * 5 + 308;
    gd = div(i % 153, 5) + 1;
    gm = (div(i, 153) % 12) + 1;
    gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }

  function j2d(jy, jm, jd) {
    var r = jalCal(jy);
    return g2d(r.gy, 3, r.leap === 0 ? 21 : 20) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1;
  }

  function d2j(jdn) {
    var gy = d2g(jdn).gy, jy = gy - 621, r, jdn1f, k, jm, jd, leap;
    r = jalCal(jy);
    jdn1f = g2d(gy, 3, r.leap === 0 ? 21 : 20);
    k = jdn - jdn1f;
    if (k >= 0) {
      if (k <= 185) {
        jm = 1 + div(k, 31);
        jd = (k % 31) + 1;
        return { jy: jy, jm: jm, jd: jd };
      }
      k -= 186;
    } else {
      jy -= 1;
      k += 179;
      if (r.leap === 1) k += 1;
    }
    jm = 7 + div(k, 30);
    jd = (k % 30) + 1;
    return { jy: jy, jm: jm, jd: jd };
  }

  function toJalali(gy, gm, gd) {
    return d2j(g2d(gy, gm, gd));
  }
  function toGregorian(jy, jm, jd) {
    return d2g(j2d(jy, jm, jd));
  }

  /** Date object -> 'YYYY/MM/DD' jalali string */
  function dateToJalaliStr(dateObj) {
    var j = toJalali(dateObj.getFullYear(), dateObj.getMonth() + 1, dateObj.getDate());
    return j.jy + '/' + pad2(j.jm) + '/' + pad2(j.jd);
  }
  /** 'YYYY/MM/DD' or 'YYYY-MM-DD' jalali string -> ISO date string (YYYY-MM-DD, gregorian) */
  function jalaliStrToIso(str) {
    var parts = String(str).trim().split(/[\/\-]/).map(Number);
    if (parts.length !== 3 || parts.some(isNaN)) return null;
    var g = toGregorian(parts[0], parts[1], parts[2]);
    return g.gy + '-' + pad2(g.gm) + '-' + pad2(g.gd);
  }
  function isoToJalaliStr(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return dateToJalaliStr(d);
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function todayIso() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }
  function todayJalali() { return dateToJalaliStr(new Date()); }

  global.Jalali = {
    toJalali: toJalali,
    toGregorian: toGregorian,
    dateToJalaliStr: dateToJalaliStr,
    jalaliStrToIso: jalaliStrToIso,
    isoToJalaliStr: isoToJalaliStr,
    todayIso: todayIso,
    todayJalali: todayJalali
  };
})(window);
