/* Giao diện Xem Ngày Cao Cấp. Phần tính nằm ở thư mục loi/, chạy trong tho.js. */
(function () {
  'use strict';
  var $ = function (s, g) { return (g || document).querySelector(s); }, $$ = function (s, g) { return [].slice.call((g || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var I = function (n) { return '<svg class="i" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; };
  var BAN = $('meta[name=version]').content, VIEC = {}; DS.viec.forEach(function (v) { VIEC[v.id] = v; });
  var khongDau = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd'); };
  var kho = { doc: function (k, d) { try { var v = JSON.parse(localStorage.getItem('ncc.' + k)); return v === null ? d : v; } catch (e) { return d; } }, ghi: function (k, v) { try { localStorage.setItem('ncc.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
  var CAI = Object.assign({ giaodien: '', km: '', muc: '', hang: 0 }, kho.doc('cai', {}));

  // ───── Nối với phần tính ─────
  var tinh = (function () {
    var w = null, cho = {}, n = 0, nap = null;
    var dung = function (id, m) { var c = cho[id]; if (!c) return; delete cho[id]; if (m.loi) c[1](new Error(m.loi)); else c[0](m.kq); };
    function thang() {                                          // mở tệp trực tiếp trên máy, không có luồng riêng: nạp thẳng vào trang
      if (nap) return nap;
      return (nap = ['dai-quai', 'ky-mon', 'than-sat', 'cau-noi'].reduce(function (p, f) { return p.then(function () { return new Promise(function (ok, hong) { var s = document.createElement('script'); s.src = 'loi/' + f + '.js?v=' + BAN; s.onload = ok; s.onerror = function () { hong(new Error('Chưa tải được phần tính')); }; document.head.appendChild(s); }); }); }, Promise.resolve()));
    }
    function ve() { var c = cho; cho = {}; w = null; Object.keys(c).forEach(function (id) { tt(c[id]); }); }
    function tt(c) { thang().then(function () { setTimeout(function () { try { c[0](XN[c[2]].apply(null, c[3])); } catch (e) { c[1](e); } }, 30); }, function (e) { nap = null; c[1](e); }); }
    var coTho = /^http/.test(location.protocol) && window.Worker;
    function mo() { try { w = new Worker('tho.js?v=' + BAN); w.onmessage = function (e) { if (!e.data.san) dung(e.data.id, e.data); }; w.onerror = function (e) { e.preventDefault && e.preventDefault(); coTho = false; ve(); }; } catch (e) { coTho = false; } }
    if (coTho) mo();
    return function (f) { var a = [].slice.call(arguments, 1); return new Promise(function (ok, hong) { var c = [ok, hong, f, a]; if (coTho && w) { var id = ++n; cho[id] = c; w.postMessage({ id: id, f: f, a: a }); } else tt(c); }); };
  })();

  // ───── Tấm mở, có nút lùi của máy ─────
  var tam = [], boQua = 0;
  function moTam(html, o) {
    o = o || {}; var d = document.createElement('dialog'); d.className = o.lop || ''; d.innerHTML = '<div class="dt"><h2 tabindex="-1" autofocus>' + (o.tieude || '') + '</h2><button class="tron" data-dong aria-label="Đóng">' + I('dong') + '</button></div><div class="dn2 ' + (o.trong || '') + '">' + html + '</div>' + (o.chan ? '<div class="dc">' + o.chan + '</div>' : '');
    document.body.appendChild(d); tam.push(d); history.pushState({ tam: tam.length }, '');
    d.showModal ? d.showModal() : d.setAttribute('open', ''); $('h2', d).focus({ preventScroll: true });
    d.addEventListener('cancel', function (e) { e.preventDefault(); dongTam(); });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-dong]')) dongTam(); });
    return d;
  }
  function goTam() { var d = tam.pop(); if (d) { if (d.close) d.close(); d.remove(); if (d.khiDong) d.khiDong(); } }
  function dongTam() { if (tam.length) history.back(); }
  function dongRoi(f) { if (!tam.length && $('#xemin') === null) return f(); sauLui = f; history.back(); }
  var sauLui = null;
  window.addEventListener('popstate', function () {
    if ($('#xemin')) dongIn(); else if (tam.length) goTam(); else dinhTuyen();
    if (sauLui) { var f = sauLui; sauLui = null; f(); }
  });

  // ───── Phiếu chọn ─────
  function gioVN() { var t = new Date(Date.now() + 7 * 3600000); return { nam: t.getUTCFullYear(), thang: t.getUTCMonth() + 1, ngay: t.getUTCDate(), gio: t.getUTCHours(), thu: ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'][t.getUTCDay()] }; }
  var P = Object.assign({ viec: 'nhap_trach', kmNo: 0, lich: 'am', nam: 0, thang: [], caNam: false, t1: '', t2: '', re: 0, goal: '', noi: ['Hà Nội', 105.85], toa: '', khung: [] }, kho.doc('phieu', {})), NAM = {};
  if (!VIEC[P.viec]) P.viec = 'nhap_trach';
  var QUEN = ['cuoi_hoi', 'nhap_trach', 'dong_tho', 'khai_truong', 'ky_ket', 'mua_ban', 'an_tang'];
  var ten1 = function (v) { return v.ten.split(' / ')[0]; };
  function veViec() {
    var v = VIEC[P.viec]; $('#viec-bt').textContent = v.icon; $('#viec-ten').textContent = v.ten;
    $('#viec-nhanh').innerHTML = QUEN.map(function (id) { return '<button type="button" class="v" data-viec="' + id + '" aria-pressed="' + (id === P.viec) + '">' + esc({ dong_tho: 'Động thổ', ky_ket: 'Ký kết', mua_ban: 'Mua nhà, xe' }[id] || ten1(VIEC[id])) + '</button>'; }).join('');
    $('#o-no').hidden = P.viec !== 'cau_tai'; $$('[data-no]').forEach(function (b) { b.setAttribute('aria-checked', +b.dataset.no === +P.kmNo); });
    var ok = P.goal === 'sach' ? !!v.them : DS.mong.some(function (g) { return g.id === P.goal; }); if (!ok) P.goal = v.goal;
    $('#mong').innerHTML = (v.them ? [{ id: 'sach', ten: v.them }] : []).concat(DS.mong).map(function (g) { return '<button type="button" class="v" role="radio" data-mong="' + g.id + '" aria-checked="' + (g.id === P.goal) + '">' + esc(g.ten) + '</button>'; }).join('');
    veRe();
  }
  function datViec(id) { P.viec = id; P.goal = VIEC[id].goal; if (id !== 'cau_tai') P.kmNo = 0; veViec(); luuPhieu(); }
  function veNam() {
    var k = P.lich === 'am' ? NAM[P.nam] : null, o = [];
    $$('[data-lich]').forEach(function (b) { b.setAttribute('aria-checked', b.dataset.lich === P.lich); });
    $('#nam').innerHTML = P.nam + (NAM[P.nam] ? '<small>' + esc(P.lich === 'am' ? NAM[P.nam].cc : 'Dương lịch') + '</small>' : '<small>&nbsp;</small>');
    if (P.lich === 'am') o = k ? k.thang.map(function (t) { return [t.key, 'T' + t.thang + (t.nhuan ? ' nhuận' : ''), t.tu]; }) : [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (t) { return [String(t), 'T' + t, '\u00a0']; });
    else o = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (t) { return [String(t), 'T' + t, '']; });
    if (k) P.thang = P.thang.filter(function (x) { return o.some(function (z) { return z[0] === x; }); });
    $('#thang').innerHTML = o.map(function (t) { return '<button type="button" data-thang="' + t[0] + '" aria-pressed="' + (!P.caNam && P.thang.indexOf(t[0]) >= 0) + '">' + t[1] + (t[2] ? '<small>từ ' + t[2] + '</small>' : '') + '</button>'; }).join('') + '<button type="button" class="canam" data-thang="tat" aria-pressed="' + !!P.caNam + '">Cả năm ' + P.nam + '</button>';
    if (!NAM[P.nam]) { var y = P.nam; tinh('traNam', y).then(function (r) { NAM[y] = r; if (P.nam === y) veNam(); }, function () {}); }
  }
  var luotTuoi = 0;
  function docTuoi(s) { var n = parseInt(s, 10); return /^\d{4}$/.test(String(s).trim()) && n >= 1900 && n <= 2100 ? n : 0; }
  function veTuoi() {
    var l = ++luotTuoi, a = [docTuoi(P.t1), docTuoi(P.t2)].filter(Boolean); veRe();
    if (!a.length) { $('#tuoi-ghi').textContent = 'Nhập năm sinh theo âm lịch.'; return; }
    Promise.all(a.map(function (y) { return tinh('traTuoi', y); })).then(function (r) { if (l !== luotTuoi) return;
      $('#tuoi-ghi').innerHTML = r.map(function (x) { return '<b>' + x.nam + ' ' + esc(x.cc) + '</b>, ' + esc(x.nap) + '. Sinh trước Tết ' + x.tet.slice(0, 5) + ' thì nhập ' + (x.nam - 1) + '.'; }).join('<br>'); }, function () {});
  }
  function veRe() {
    var a = docTuoi(P.t1), b = docTuoi(P.t2), h = P.viec === 'cuoi_hoi' && a; $('#o-re').hidden = !h; if (!h) return;
    $('#n-re').textContent = b ? 'Ai là chú rể' : 'Tuổi ' + a + ' là nam hay nữ';
    $('#re').innerHTML = (b ? ['Tuổi ' + a, 'Tuổi ' + b] : ['Nam', 'Nữ']).map(function (t, i) { return '<button type="button" role="radio" data-re="' + i + '" aria-checked="' + (+P.re === i) + '">' + t + '</button>'; }).join('');
  }
  function docToa(s) { s = String(s).trim().replace(',', '.').replace('°', ''); if (!s) return null; var v = /^\d{1,3}(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; return v >= 0 && v <= 360 ? (v === 360 ? 0 : v) : undefined; }
  var luotToa = 0;
  function veToa() {
    var v = docToa(P.toa), g = $('#toa-ghi'), l = ++luotToa; g.classList.toggle('loi', v === undefined);
    if (v === null) { g.textContent = 'Tọa là phía sau lưng nhà, mộ hoặc nơi làm, ngược với hướng mặt tiền. Bỏ trống thì chỉ xét theo tuổi.'; return; }
    if (v === undefined) { g.textContent = 'Tọa nhập số độ từ 0 đến 360, ví dụ 180 hoặc 172,5.'; return; }
    tinh('traToa', v).then(function (t) { if (l === luotToa && t) g.innerHTML = 'Tọa sơn <b>' + esc(t.son) + '</b>, quẻ <b>' + esc(t.que) + '</b>.'; }, function () {});
  }
  function veKhung() { $('#khung').innerHTML = '<button type="button" class="v" data-khung="" aria-pressed="' + !P.khung.length + '">Cả ngày</button>' + DS.khung.map(function (k) { return '<button type="button" class="v" data-khung="' + k.id + '" aria-pressed="' + (P.khung.indexOf(k.id) >= 0) + '">' + k.ten + ' <small>' + k.luc.replace(/:00/g, 'h').replace(/\b0/g, '') + '</small></button>'; }).join(''); }
  function luuPhieu() { kho.ghi('phieu', P); }
  function vePhieu() { $('#tuoi1').value = P.t1; $('#tuoi2').value = P.t2; $('#toa').value = P.toa; $('#noi-ten').textContent = P.noi[0]; veViec(); veNam(); veTuoi(); veToa(); veKhung(); }

  $('#phieu').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b || b.id === 'xem') return; var d = b.dataset, i; baoLoi('');
    if (b.id === 'viec') return chonViec(); if (b.id === 'noi') return chonNoi();
    if (d.viec) return datViec(d.viec);
    if (d.no) { P.kmNo = +d.no; veViec(); }
    if (d.lich) { if (d.lich !== P.lich) { P.lich = d.lich; P.thang = P.thang.map(function (x) { return x.replace('n', ''); }); } veNam(); }
    if (b.id === 'nam-tru' || b.id === 'nam-cong') { P.nam = Math.min(2100, Math.max(1950, P.nam + (b.id === 'nam-cong' ? 1 : -1))); veNam(); }
    if (d.thang === 'tat') { P.caNam = !P.caNam; veNam(); }
    else if (d.thang) { if (P.caNam) { P.caNam = false; P.thang = [d.thang]; } else { i = P.thang.indexOf(d.thang); if (i >= 0) P.thang.splice(i, 1); else P.thang.push(d.thang); } veNam(); }
    if (d.mong) { P.goal = d.mong; $$('[data-mong]').forEach(function (x) { x.setAttribute('aria-checked', x.dataset.mong === P.goal); }); }
    if (d.re) { P.re = +d.re; veRe(); }
    if ('khung' in d) { if (!d.khung) P.khung = []; else { i = P.khung.indexOf(d.khung); if (i >= 0) P.khung.splice(i, 1); else P.khung.push(d.khung); if (P.khung.length === 4) P.khung = []; } veKhung(); }
    luuPhieu();
  });
  $('#tuoi1').addEventListener('input', function () { P.t1 = this.value.trim(); veTuoi(); luuPhieu(); baoLoi(''); });
  $('#tuoi2').addEventListener('input', function () { P.t2 = this.value.trim(); veTuoi(); luuPhieu(); baoLoi(''); });
  $('#toa').addEventListener('input', function () { P.toa = this.value.trim(); veToa(); luuPhieu(); baoLoi(''); });

  function danhSach(o) {                                        // tấm chọn có ô tìm
    var t = moTam('<div class="tim"><input class="o" type="search" placeholder="' + o.tim + '" aria-label="' + o.tim + '" enterkeyhint="search"></div><div class="ds"></div>' + (o.duoi || ''), { tieude: o.tieude }), ve = function (q) { $('.ds', t).innerHTML = o.ve(khongDau(q || '').trim()) || '<p class="ghi" style="padding:16px 4px">Không tìm thấy. Bạn thử từ khác.</p>'; };
    ve(''); $('input[type=search]', t).addEventListener('input', function () { ve(this.value); });
    $('.ds', t).addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) dongRoi(function () { o.chon(b.dataset.id); }); });
    return t;
  }
  function chonViec() {
    danhSach({ tieude: 'Việc cần xem', tim: 'Tìm việc, ví dụ: mở quán', chon: datViec, ve: function (q) {
      var h = function (v) { return '<button type="button" data-id="' + v.id + '"' + (v.id === P.viec ? ' aria-current="true"' : '') + '><span class="bt">' + v.icon + '</span>' + esc(v.ten) + '</button>'; };
      var co = DS.viec.filter(function (v) { return !q || khongDau(v.ten).indexOf(q) >= 0 || v.goi.some(function (g) { return g.indexOf(q) >= 0; }); });
      var a = co.filter(function (v) { return !v.moi; }), b = co.filter(function (v) { return v.moi; });
      return a.map(h).join('') + (b.length ? '<p class="nhom">Việc riêng của Đại Quái</p>' + b.map(h).join('') : ''); } });
  }
  function chonNoi() {
    var t = danhSach({ tieude: 'Nơi xem', tim: 'Tìm tỉnh, thành phố', chon: function (i) { var n = DS.noi[+i]; P.noi = [n[0], n[1]]; $('#noi-ten').textContent = n[0]; luuPhieu(); },
      duoi: '<p class="nhom">Nơi không có trong danh sách</p><div class="muc" style="padding:4px 0"><label><span class="nhan">Kinh độ Đông của nơi xem</span><input class="o" id="kd" inputmode="decimal" placeholder="Ví dụ 105,85"></label><button type="button" class="phu" id="kd-ok" style="width:100%;margin-top:8px">Dùng kinh độ này</button><p class="ghi" id="kd-loi">Xem trên bản đồ: số thứ hai của tọa độ, từ 100 đến 112 ở Việt Nam.</p></div>',
      ve: function (q) { return DS.noi.map(function (n, i) { return [n, i]; }).filter(function (x) { return !q || khongDau(x[0][0]).indexOf(q) >= 0 || x[0][2].some(function (g) { return g.indexOf(q) >= 0; }); }).map(function (x) { return '<button type="button" data-id="' + x[1] + '"' + (x[0][0] === P.noi[0] ? ' aria-current="true"' : '') + '>' + esc(x[0][0]) + '<small>' + String(x[0][1].toFixed(2)).replace('.', ',') + '°</small></button>'; }).join(''); } });
    $('#kd-ok', t).onclick = function () { var v = parseFloat($('#kd', t).value.replace(',', '.')); if (!(v >= 60 && v <= 180)) { $('#kd-loi', t).className = 'ghi loi'; $('#kd-loi', t).textContent = 'Kinh độ cần là số từ 60 đến 180.'; return; } dongRoi(function () { P.noi = ['Kinh độ ' + String(v).replace('.', ',') + '°', v]; $('#noi-ten').textContent = P.noi[0]; luuPhieu(); }); };
  }
  function baoLoi(t, o) { var l = $('#loi'); l.hidden = !t; l.textContent = t; if (t && o) o.focus(); }

  function layDon() {
    var a = docTuoi(P.t1), b = docTuoi(P.t2), toa = docToa(P.toa);
    if (!P.caNam && !P.thang.length) return baoLoi('Bạn chọn ít nhất một tháng, hoặc cả năm.');
    if (!a) return baoLoi('Bạn nhập năm sinh âm lịch, đủ bốn số.', $('#tuoi1'));
    if (P.t2 && !b) return baoLoi('Tuổi xem 2 cần đủ bốn số, hoặc bỏ trống.', $('#tuoi2'));
    if (Math.max(a, b) > P.nam) return baoLoi('Năm sinh lớn hơn năm xem ' + P.nam + '.', $('#tuoi1'));
    if (toa === undefined) return baoLoi('Tọa cần là số từ 0 đến 360, hoặc bỏ trống.', $('#toa'));
    var s = P.thang.slice().sort(function (x, y) { return parseInt(x, 10) - parseInt(y, 10) || x.length - y.length; }), d = { viec: P.viec, year: P.nam, births: b ? [a, b] : [a], loc: { name: P.noi[0], lng: P.noi[1] }, toa: toa, goal: P.goal, khung: DS.khung.map(function (k) { return k.id; }).filter(function (k) { return P.khung.indexOf(k) >= 0; }) };
    if (P.lich === 'duong') d.solar = P.caNam ? [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(String) : s; else if (P.caNam) d.allYear = true; else d.months = s;
    if (P.viec === 'cuoi_hoi') d.sex = b ? (+P.re ? ['nu', 'nam'] : ['nam', 'nu']) : [+P.re ? 'nu' : 'nam'];
    if (P.viec === 'cau_tai' && +P.kmNo) d.kmNo = 1;
    return d;
  }
  $('#phieu').addEventListener('submit', function (e) { e.preventDefault(); var d = layDon(); if (d) { if (document.activeElement) document.activeElement.blur(); chay(d, {}); } });

  // ───── Kết quả ─────
  var KQ = null;                                                // { don, cai, kq, chon:{}, mo:{}, loc, them:{}, luuId }
  function choDi(t) { var c = $('#cho'), i = 1; $('#cho-chu').textContent = t || ''; if (!t) { c.hidden = true; clearInterval(choDi.h); return; } c.hidden = false; $('i', c).textContent = 'Đang chọn'; $('strong', c).textContent = 1; $('small', c).textContent = 'ngày tốt'; clearInterval(choDi.h); choDi.h = setInterval(function () { i = i % 30 + 1; $('strong', c).textContent = i; }, 110); }
  function chay(d, o) {
    var c = o.cai || { km: CAI.km, muc: CAI.muc };
    choDi(d.allYear || (d.solar && d.solar.length > 3) ? 'Đang xét từng ngày trong năm' : 'Đang xét từng ngày trong tháng');
    return tinh('chay', d, c).then(function (kq) {
      choDi(''); KQ = { don: d, cai: c, kq: kq, chon: o.chon || {}, mo: {}, loc: 'tat', km: kq.km ? CAI.hang || 0 : 0, them: {}, id: o.id || null };
      KQ.ds = {}; kq.thangs.forEach(function (t) { t.chinh.concat(t.them).forEach(function (n) { KQ.ds[n.jdn] = n; }); });
      if (!o.laiMay) luuLich(); veKetQua(); if (location.hash !== '#ketqua') location.hash = '#ketqua'; else dinhTuyen(); window.scrollTo(0, 0);
    }, function (e) { choDi(''); baoLoi('Chưa tính được: ' + e.message + '. Bạn bấm Xem ngày tốt lần nữa, nếu vẫn lỗi thì tải lại trang.'); if (location.hash === '#ketqua' && !KQ) location.hash = '#xem'; });
  }
  var sao = function (n) { return n ? '<span class="saos" role="img" aria-label="' + n + ' sao">' + '★★★★★★'.slice(0, n) + '</span>' : ''; };
  var tenViec = function (s) { return String(s).replace(/^[^\wÀ-ỹ]+/, ''); };
  function giaiDong(n) { var p = n.duong.split('/'); return '<div class="to"><i>' + esc(n.thu) + '</i><strong>' + p[0] + '</strong><small>' + p[1] + '/' + p[2] + '</small></div>'; }
  function gioDau(n) { return n.gio.filter(function (g) { return g.truoc; })[0] || n.gio.filter(function (g) { return g.dau && !g.sau; })[0] || n.gio[0]; }
  function soHuong(l) { return l.map(function (z, i) { return (l.length > 1 ? (i + 1) + '. ' : '') + z.ten; }).join(', '); }   // có hai hướng thì đánh số, số 1 tốt hơn
  function soLuuY(n) { return n.bao.length + (n.giua ? 1 : 0) + (n.dq && n.dq.xau ? 1 : 0); }
  function theNgay(n) {
    var tong = n.gio.length; n = theoKM(n);
    var g = gioDau(n), mo = KQ.mo[n.jdn], y = soLuuY(n);
    var h = '<article class="the ngay' + (mo ? ' sang' : '') + '" data-ngay="' + n.jdn + '"><button class="mo" data-mo aria-expanded="' + !!mo + '">' + giaiDong(n) + '<span><span class="am">' + (n.dau ? '<span class="dn">' + n.dau + '</span>' : '') + '<b>' + esc(n.canChi) + '</b>, âm ' + n.am + '</span>';
    if (g) h += '<span class="nhat"><em>' + (g.truoc ? 'Nên chọn trước' : n.gio.length > 1 ? n.gio.length + ' giờ dùng được' : 'Giờ dùng được') + (n.gio.length < tong ? ', trong ' + tong + ' giờ' : '') + '</em><strong>' + esc(g.canChi) + '</strong> ' + sao(g.sao) + '<span style="display:block;font-weight:600">' + esc(g.luc) + '</span>' + (g.huong && g.huong.length ? '<span class="h">Hướng ' + esc(soHuong(g.huong)) + '</span>' : '') + '</span>';
    else h += '<span class="nhat"><em>Chưa có giờ nào phù hợp' + (KQ.don.khung.length ? ' trong khung giờ đã chọn' : '') + '</em></span>';
    if (n.ky) h += '<span class="luuy">Có điều kỵ đúng việc này</span>'; else if (y) h += '<span class="luuy nhe">' + y + ' điều cần lưu ý</span>';
    h += '</span></button><button class="luu" data-chon aria-pressed="' + !!KQ.chon[n.jdn] + '" aria-label="Chọn ngày ' + n.duong + ' để so">' + I('luu') + '</button><i class="mui"></i>' + (mo ? ruot(n) : '') + '</article>';
    return h;
  }
  function moGio(g) {
    var d2 = g.dau === '💎' || g.dau === '🥇', c = [];
    if (g.khac.length) c.push(['Khắc tốt', '<div class="kh">' + g.khac.map(function (k) { return '<span>' + k.id + ' ' + esc(k.luc.replace('-', '–')) + '</span>'; }).join('') + '</div>']);
    if (g.huong && g.huong.length) c.push(['Hướng tốt', '<div class="hg">' + g.huong.map(function (z, i) { return '<b>' + (g.huong.length > 1 ? (i + 1) + '. ' : '') + esc(z.ten) + '</b>' + (z.ghi ? ' <small>(' + esc(z.ghi) + ')</small>' : ''); }).join(' ') + '</div>']);
    else if (g.huong && d2 && !g.kmKy && !g.kmKyNgay) c.push(['Hướng tốt', 'Giờ này chưa có']);
    if (g.cat) c.push(['Kỳ Môn', esc(g.cat)]);
    if (g.kmKy) c.push(['Kỳ Môn', '<span class="x">Khuyên tránh: ' + esc(g.kmKy) + '</span>']);
    if (g.dq) c.push(['Đại Quái', '<b>' + esc(g.dq.muc) + '</b>' + (g.dq.y ? ', ' + esc(g.dq.y) : '') + (g.dq.kem ? ', nhưng Kỳ Môn khuyên tránh giờ này' : '')]);
    if (g.nho && g.nho.length) c.push(['Tốt nhờ', esc(g.nho.join(', '))]);
    if (g.sau) c.push(['Để sau vì', esc(g.sau)]);
    return '<div class="gio"><div class="g1"><b>' + esc(g.canChi) + '</b><span>' + esc(g.luc) + '</span></div><div class="g2">' + (g.dau ? '<span>' + g.dau + '</span>' : '') + sao(g.sao) + (g.truoc ? '<span class="tem">Nên chọn trước</span>' : '') + (g.sau ? '<span class="tem sau">Nên để sau</span>' : '') + '</div>' + (c.length ? '<dl class="ct">' + c.map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('') + '</dl>' : '') + '</div>';
  }
  function ruot(n) {
    var b = [];
    if (n.len) b.push('<li>Ngày này vốn thuộc nhóm đề xuất thêm, được đưa lên danh sách chính vì có giờ ' + n.len + '.</li>');
    if (n.gio.length && n.gio.every(function (g) { return g.kmKyNgay; })) b.push('<li>Kỳ Môn khuyên tránh cả ngày này, ngày vẫn giữ theo Thần Sát.</li>');
    if (n.giua) b.push('<li class="x">' + esc(n.giua) + '</li>');
    n.bao.forEach(function (x) { b.push('<li class="x">' + esc(x) + '</li>'); });
    if (n.dq) b.push('<li' + (n.dq.xau ? ' class="x"' : '') + '>' + esc(n.dq.chu) + '</li>');
    if (n.tiet) b.push('<li>' + esc(n.tiet) + '</li>');
    return '<div class="ruot">' + n.gio.map(moGio).join('') + '<div class="cuoi"><div><span>Tài Thần của ngày</span><b>' + esc(n.tai) + '</b></div><div><span>Hỷ Thần của ngày</span><b>' + esc(n.hy) + '</b></div>' +
      n.mau.map(function (m) { return '<div><span>Màu thuận lợi' + (n.mau.length > 1 || KQ.don.births.length > 1 ? ', tuổi ' + m.tuoi : '') + '</span><b>' + esc(m.mau) + ' ' + esc(m.ten && m.ten !== m.mau ? m.ten : '') + '</b></div>'; }).join('') + '</div>' + (b.length ? '<ul class="dsbao">' + b.join('') + '</ul>' : '') +
      '<div class="haint"><button class="phu" data-sau>Chuyên sâu</button><button class="phu" data-gui>' + I('gui') + 'Chia sẻ</button></div></div>';
  }
  // Lọc theo mức Kỳ Môn của giờ: chỉ đổi phần nhìn thấy, không đổi kết quả, bản in hay lời chia sẻ. Mức 0 là hiện đủ như bot.
  // Mức chọn ở Cài đặt và ở trang kết quả là một, lưu trên máy (CAI.hang).
  var HANG = [[0, 'Tất cả'], [2, 'Khá'], [3, 'Đại cát'], [4, 'Thượng cát']];
  function tenHang(v) { return HANG.filter(function (x) { return x[0] === v; })[0][1]; }
  function datKM(v) { CAI.hang = v; kho.ghi('cai', CAI); if (KQ && KQ.kq.km) { KQ.km = v; veKM(); veDs(); } }
  function theoKM(n) { return KQ.km ? Object.assign({}, n, { gio: n.gio.filter(function (g) { return g.hang >= KQ.km; }) }) : n; }
  function hop(n) { var l = KQ.loc; if (KQ.km && !theoKM(n).gio.length) return false; return l === 'tat' || (l === 'chon' ? KQ.chon[n.jdn] : l === 'khac' ? !n.dau || n.dau === '🥈' : n.dau === l); }
  function soChon() { return Object.keys(KQ.chon).filter(function (j) { return KQ.chon[j]; }).length; }
  function thangChu(d) { var l = d.solar || d.months || []; return d.allYear || l.length === 12 ? 'Cả năm ' + (d.solar ? 'dương lịch,' : 'âm lịch,') : 'Tháng ' + l.map(function (x) { return parseInt(x, 10) + (/n$/.test(x) ? ' nhuận' : ''); }).join(', ') + (d.solar ? ' dương lịch' : ' âm lịch'); }
  function veKetQua() {
    var k = KQ.kq, c = { '💎': 0, '🥇': 0, khac: 0, tat: 0 }, them = 0;
    k.thangs.forEach(function (t) { t.chinh.forEach(function (n) { c.tat++; if (n.dau === '💎' || n.dau === '🥇') c[n.dau]++; else c.khac++; }); them += t.them.length; });
    KQ.dem = c;
    var h = '<div class="the tom"><div class="dong"><h2>' + esc(tenViec(k.viec)) + '</h2><button class="phu sua" data-sua>Sửa</button></div><p>' + esc(thangChu(KQ.don)) + ' năm <b>' + k.nam + ' ' + esc(k.namCC) + '</b><br>Tuổi ' + k.tuoi.map(function (t) { return '<b>' + t.nam + ' ' + esc(t.cc) + '</b>' + (k.re && k.tuoi.length > 1 && t.nam === k.re ? ' (chú rể)' : ''); }).join(' và ') + '<br>' + esc(k.goal) + ', tại ' + esc(k.noi) + (k.toa ? '<br>Tọa ' + esc(k.toa) : '') + (KQ.don.khung.length ? '<br>' + esc(k.khung) : '') + '</p>' +
      '<div class="dem"><div><b>' + c.tat + '</b>ngày gợi ý</div><div><b>' + c['💎'] + '</b>ngày 💎</div><div><b>' + c['🥇'] + '</b>ngày 🥇</div></div><div id="km-bao" hidden></div>' +
      (k.canhNam ? '<div class="bao">' + I('bao') + '<span>' + esc(k.canhNam) + '</span></div>' : '') + (k.canhToa ? '<div class="bao">' + I('bao') + '<span>' + esc(k.canhToa) + '</span></div>' : '') +
      (k.canhDQ ? '<div class="bao">' + I('bao') + '<span>' + esc(k.canhDQ) + (k.boToa && k.viecToa ? ' Bỏ Tọa thì không xét được hợp kỵ của Tọa nhà hoặc mộ.' : '') + (k.boToa ? '<br><button class="phu" data-notoa style="margin-top:8px">Chỉ xét theo tuổi</button>' : '') + '</span></div>' : '') +
      (k.dongTho && c.tat ? '<div class="bao nhe">' + I('tin') + '<span>Khởi công nhỏ, phá dỡ, sửa chữa nhỏ thì yên tâm dùng các ngày dưới. Động thổ công trình lớn cần xem thêm tuổi gia chủ có được động thổ trong năm không, và phương vị được động thổ trong năm.</span></div>' : '') +
      '<details><summary>Ghi chú cho Thầy</summary><dl class="dl">' + [['Quẻ của tuổi', k.queTuoi], ['Nạp âm', k.tuoi.map(function (t) { return t.nam + ': ' + t.nap; }).join(', ')], ['Đại Quái, mức lọc', k.muc], ['Kỳ Môn', k.km + (k.kmViec ? '. Việc: ' + k.kmViec : '')]].filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' + (k.capTuoi ? '<p style="color:var(--chu)"><b>Đại Quái giữa hai tuổi.</b> ' + esc(k.capTuoi) + '</p>' : '') + '<p style="color:var(--chu)"><b>Giờ theo việc.</b> ' + esc(k.luatGio) + '</p></details></div>' +
      '<div class="lam"><button class="phu" data-in>' + I('in') + 'In, PDF</button><button class="phu" data-guinhieu>' + I('gui') + 'Chia sẻ</button><button class="phu" data-so>' + I('so') + '<span>So ngày</span></button></div>' +
      (k.km ? '<div class="lockm"><span class="nhan" id="n-km">Kỳ Môn, lọc giờ từ mức</span><div class="doi" id="kms" role="radiogroup" aria-labelledby="n-km"></div><p class="ghi" id="km-ghi"></p></div>' : '') +
      '<div class="dinh"><div class="cuon" id="locs"></div></div><p class="ghi" style="margin-top:4px">' + esc((k.luat4 ? k.luat4 + ' ' : '') + k.nghiaHuong) + '</p><div id="ds"></div>' + (them ? '<p class="canchan">Ngày tham khảo thêm chưa đạt trọn bộ tiêu chí nhưng vẫn thuận lợi.</p>' : '');
    $('#ketqua').innerHTML = h; veKM(); veLoc(); veDs();
  }
  function veKM() {
    if (!$('#kms')) return; var so = 0, ng = 0;
    $('#kms').innerHTML = HANG.map(function (x) { return '<button type="button" role="radio" data-km="' + x[0] + '" aria-checked="' + (KQ.km === x[0]) + '">' + x[1] + '</button>'; }).join('');
    KQ.kq.thangs.forEach(function (t) { t.chinh.concat(t.them).forEach(function (n) { var c = theoKM(n).gio.length; so += c; if (c) ng++; }); });
    $('#km-ghi').textContent = KQ.km ? 'Mức này được nhớ cho các lần xem sau. Chỉ lọc trên màn hình, bản in và lời chia sẻ vẫn đủ giờ.' : ''; $('#km-ghi').hidden = !KQ.km;
    $('#km-bao').innerHTML = KQ.km ? '<div class="bao nhe">' + I('tin') + '<span>Đang lọc giờ theo Kỳ Môn từ mức <b>' + tenHang(KQ.km) + '</b>: còn ' + so + ' giờ ở ' + ng + ' ngày, tính cả ngày tham khảo.<br><button class="phu" data-km="0" style="margin-top:8px">Hiện đủ giờ</button></span></div>' : ''; $('#km-bao').hidden = !KQ.km;
  }
  function veLoc() {
    var c = KQ.dem, s = soChon(), ds = [['tat', 'Tất cả ' + c.tat], ['💎', '💎 ' + c['💎']], ['🥇', '🥇 ' + c['🥇']], ['khac', 'Còn lại ' + c.khac], ['chon', 'Đã chọn ' + s]];
    $('#locs').innerHTML = ds.filter(function (x) { return x[0] === 'tat' || x[0] === KQ.loc || (x[0] === 'chon' ? s : c[x[0]]); }).map(function (x) { return '<button class="v" data-loc="' + x[0] + '" aria-pressed="' + (KQ.loc === x[0]) + '">' + x[1] + '</button>'; }).join('') + (KQ.kq.thangs.length > 2 ? KQ.kq.thangs.map(function (t, i) { return '<button class="v" data-toi="' + i + '">' + esc(t.ten.replace(/ (âm|dương) lịch/, '')) + '</button>'; }).join('') : '');
    var b = $('[data-so] span'); if (b) b.textContent = s ? 'So (' + s + ')' : 'So ngày';
  }
  var GHI = { thieu: 'Tháng này chưa có ngày nào đạt đủ tiêu chí chặt. Bạn xem các ngày tham khảo ở dưới.', khong: 'Tháng này chưa tìm được ngày phù hợp với việc này.', khongkc: 'Tháng này chưa có ngày 💎 đạt đủ ba phương pháp, các ngày 🥇 xếp đầu.', khongdau: 'Các ngày dưới đây đạt Thần Sát nhưng chưa có giờ 💎 hay 🥇, vẫn dùng được.' };
  function veDs() {
    var co = 0, h = KQ.kq.thangs.map(function (t, i) {
      var a = t.chinh.filter(hop), b = t.them.filter(hop), mo = KQ.them[i] || KQ.loc === 'chon'; if ((KQ.loc !== 'tat' || KQ.km) && !a.length && !b.length) return ''; co++;
      var d = [t.n1 ? t.n1 + ' ngày 💎' : '', t.n2 ? t.n2 + ' ngày 🥇' : ''].filter(Boolean).join(', ');
      return '<section class="thangkq" id="t' + i + '"><h3>' + esc(t.ten) + '</h3><p>' + (KQ.loc === 'tat' && !KQ.km ? (t.chinh.length ? 'Gợi ý ' + t.chinh.length + ' trong ' + t.tong + ' ngày' + (d ? ', có ' + d : '') + '.' + (t.kyCuoi ? ' Ngày có điều kỵ đúng việc xếp cuối.' : '') : '') + (t.ghi && (!t.chinh.length || KQ.kq.thangs.length < 3) ? ' ' + GHI[t.ghi] : '') : a.length + b.length + ' ngày') + '</p></section>' + a.map(theNgay).join('') + (KQ.loc === 'tat' && !KQ.km && t.bo ? '<p class="ghi" style="margin:8px 0">Ngày đạt Thần Sát nhưng đã bỏ vì không còn giờ tốt: ' + esc(t.bo) + '.</p>' : '') +
        (b.length ? (mo ? '<p class="gop" style="margin:14px 0 8px">' + b.length + ' ngày tham khảo thêm</p>' + b.map(theNgay).join('') : '<button class="phu them" data-them="' + i + '">Xem thêm ' + b.length + ' ngày tham khảo</button>') : '');
    }).join('');
    $('#ds').innerHTML = co ? h : '<div class="trong"><b>Không có ngày nào ở mục này</b>' + (KQ.km ? 'Đang lọc giờ theo Kỳ Môn từ mức ' + tenHang(KQ.km) + '. Bạn chọn mức thấp hơn, hoặc “Tất cả”.' : 'Bạn chọn lại “Tất cả” để xem đủ.') + '</div>';
  }
  $('#ketqua').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var d = b.dataset, th = b.closest('[data-ngay]'), j = th && +th.dataset.ngay;
    if ('mo' in d) { KQ.mo[j] = !KQ.mo[j]; var t = document.createElement('div'); t.innerHTML = theNgay(KQ.ds[j]); th.replaceWith(t.firstChild); var m = $('[data-ngay="' + j + '"] .mo'); m.focus({ preventScroll: true }); var y = m.getBoundingClientRect().top; if (KQ.mo[j] && y < 125) window.scrollBy(0, y - 130); return; }
    if ('chon' in d) { KQ.chon[j] = !KQ.chon[j]; if (!KQ.chon[j]) delete KQ.chon[j]; b.setAttribute('aria-pressed', !!KQ.chon[j]); veLoc(); luuLich(); if (KQ.loc === 'chon') veDs(); return; }
    if ('sau' in d) return chuyenSau(j);
    if ('gui' in d) return gui([j]);
    if ('guinhieu' in d) return chonGui();
    if ('in' in d) return chonIn();
    if ('so' in d) return soNgay();
    if ('sua' in d) { location.hash = '#xem'; return; }
    if ('notoa' in d) { P.toa = ''; luuPhieu(); vePhieu(); chay(Object.assign({}, KQ.don, { toa: null }), { cai: KQ.cai }); return; }
    if (d.loc) { KQ.loc = d.loc; veLoc(); veDs(); var y2 = $('.dinh').offsetTop - 62; if (window.scrollY > y2) window.scrollTo(0, y2); return; }
    if (d.km) { datKM(+d.km); return; }
    if (d.toi) { if (KQ.loc !== 'tat') { KQ.loc = 'tat'; veLoc(); veDs(); } var tt = $('#t' + d.toi); if (tt) tt.scrollIntoView(); else bao('Tháng này không có giờ từ mức ' + tenHang(KQ.km)); return; }
    if (d.them) { KQ.them[d.them] = true; veDs(); }
  });

  // ───── Chia sẻ ─────
  function bao(t) { var d = document.createElement('div'); d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;left:50%;bottom:calc(84px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#2a1411;color:#fff;padding:11px 18px;border-radius:12px;font-weight:600;font-size:15px;z-index:99;width:max-content;max-width:88vw;text-align:center'; d.textContent = t; (tam[tam.length - 1] || document.body).appendChild(d); setTimeout(function () { d.remove(); }, 2600); }
  function chep(t) { var x = function () { var a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); bao(ok ? 'Đã chép, bạn dán vào Zalo hay tin nhắn' : 'Máy không cho chép'); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { bao('Đã chép, bạn dán vào Zalo hay tin nhắn'); }, x); else x(); }
  function gui(js) { tinh('chiaSe', js).then(function (t) {
    var d = moTam('<pre style="white-space:pre-wrap;overflow-wrap:anywhere;font:15px/1.5 inherit;font-family:inherit;margin:0" id="chugui"></pre>', { tieude: 'Chia sẻ ' + js.length + ' ngày', chan: '<div class="haint" style="margin:0"><button class="phu" id="g-chep">Chép chữ</button><button class="chinh" id="g-gui" style="min-height:46px;font-size:16px">Gửi đi</button></div>' });
    $('#chugui', d).textContent = t; $('#g-chep', d).onclick = function () { chep(t); }; if (navigator.share) $('#g-gui', d).onclick = function () { navigator.share({ text: t }).catch(function () {}); }; else { $('#g-gui', d).textContent = 'Chép chữ'; $('#g-gui', d).onclick = function () { chep(t); }; $('#g-chep', d).remove(); $('.haint', d).style.gridTemplateColumns = '1fr'; }
  }, function () { bao('Chưa lập được nội dung, bạn thử lại'); }); }
  var ngayChinh = function () { var o = []; KQ.kq.thangs.forEach(function (t) { t.chinh.forEach(function (n) { o.push(n.jdn); }); }); return o; };
  var ngayChon = function () { return Object.keys(KQ.chon).map(Number).filter(function (j) { return KQ.chon[j] && KQ.ds[j]; }).sort(function (a, b) { return a - b; }); };
  function chonGui() { var c = ngayChon(), t = ngayChinh(); if (c.length) return gui(c); if (!t.length) return bao('Chưa có ngày nào để chia sẻ'); gui(t.slice(0, 5)); if (t.length > 5) setTimeout(function () { bao('Đang lấy 5 ngày đầu. Muốn gửi ngày khác, bạn đánh dấu ngày đó'); }, 400); }

  // ───── In, PDF ─────
  function chonIn() {
    var c = ngayChon(), tt = ngayChinh().length; if (!tt && !Object.keys(KQ.ds).length) return bao('Chưa có ngày nào để in');
    var d = moTam('<span class="nhan">Bản in</span><div class="doi" role="radiogroup" id="in-ban"><button role="radio" aria-checked="true" data-b="0">Bản cho khách</button><button role="radio" aria-checked="false" data-b="1">Bản của Thầy</button></div><p class="ghi" id="in-ghi"></p><span class="nhan" style="margin-top:16px">Ngày đưa vào</span><div class="day" role="radiogroup" id="in-ngay">' + (c.length ? '<button class="v" role="radio" data-n="chon" aria-checked="true">' + c.length + ' ngày đã chọn</button>' : '') + (tt ? '<button class="v" role="radio" data-n="chinh" aria-checked="' + !c.length + '">' + tt + ' ngày gợi ý</button>' : '') + '<button class="v" role="radio" data-n="het" aria-checked="' + (!c.length && !tt) + '">Thêm cả ngày tham khảo</button></div><label id="in-ten-o" style="display:block;margin-top:16px"><span class="nhan">Tên khách (nếu muốn ghi)</span><input class="o" id="in-ten" maxlength="60" autocomplete="off"></label>', { tieude: 'In hoặc lưu PDF', chan: '<button class="chinh" id="in-xem">Xem bản in</button>' });
    var ban = 0, n = c.length ? 'chon' : tt ? 'chinh' : 'het', ghi = function () { $('#in-ghi', d).textContent = ban ? 'Có thêm điểm, bàn Kỳ Môn từng giờ và nhật khóa Đại Quái.' : 'Làm nổi ngày, giờ, khắc và hướng tốt. Không có phần chuyên sâu.'; $('#in-ten-o', d).hidden = !!ban; $('#in-ten-o', d).style.display = ban ? 'none' : 'block'; }; ghi();
    d.addEventListener('click', function (e) { var b = e.target.closest('[role=radio]'); if (!b) return; $$('[role=radio]', b.parentNode).forEach(function (x) { x.setAttribute('aria-checked', x === b); }); if (b.dataset.b) { ban = +b.dataset.b; ghi(); } else n = b.dataset.n; });
    $('#in-xem', d).onclick = function () { var o = { chu: !!ban, them: n === 'het', chon: n === 'chon' ? c : null, ten: $('#in-ten', d).value.trim() }; this.disabled = true; this.textContent = 'Đang lập bản in'; tinh('banIn', o).then(function (r) { dongRoi(function () { if (!r || !r.soNgay) return bao('Chưa có ngày nào để in'); moIn(r); }); }, function () { bao('Chưa lập được bản in, bạn thử lại'); dongTam(); }); };
  }
  var tenCu = document.title;
  function moIn(r) {
    var d = document.createElement('div'); d.id = 'xemin'; d.innerHTML = '<div class="tren"><button class="tron" id="in-dong" aria-label="Đóng">' + I('dong') + '</button><p>' + r.soNgay + ' ngày</p><button class="chinh" id="in-di" style="width:auto;min-height:46px;padding:0 20px;font-size:16px">In, lưu PDF</button></div><div class="chua"><div id="banin"></div></div>';
    document.body.appendChild(d); var tl = new DOMParser().parseFromString(r.html, 'text/html'); $('#banin').innerHTML = tl.body.innerHTML;
    Array.prototype.forEach.call(tl.querySelectorAll('style'), function (x) { if (x.textContent.indexOf('@bottom-right') > 0) d.appendChild(document.importNode(x, true)); });   // ấn nhỏ ở chân trang bản khách; đóng bản in thì mất theo
    history.pushState({ in: 1 }, ''); document.body.style.overflow = 'hidden';
    var z = function () { var b = $('#banin'); if (b) b.style.zoom = Math.min(1, ($('.chua').clientWidth - 16) / 794); }; z(); window.addEventListener('resize', z); d.bo = z;
    $('#in-dong').onclick = function () { history.back(); }; $('#in-di').onclick = function () { document.title = r.ten; window.print(); }; window.onafterprint = function () { document.title = tenCu; };
  }
  function dongIn() { var d = $('#xemin'); if (d) { window.removeEventListener('resize', d.bo); d.remove(); document.body.style.overflow = ''; document.title = tenCu; } }

  // ───── So ngày ─────
  function soNgay() {
    var c = ngayChon(); if (c.length < 2) return moTam('<p>Bạn bấm dấu trang ' + '<span style="display:inline-block;vertical-align:-5px;color:var(--son)">' + I('luu') + '</span>' + ' ở góc phải của từ hai ngày trở lên, rồi mở lại mục này để đặt các ngày cạnh nhau.</p>', { tieude: 'So ngày' });
    var l = c.map(function (j) { return KQ.ds[j]; }), dem = function (n, x) { return n.gio.filter(function (g) { return g.dau === x; }).length; };
    var H = [['', function (n) { return giaiDong(n) + '<b style="display:block;margin-top:7px">' + (n.dau ? n.dau + ' ' : '') + esc(n.canChi) + '</b>âm ' + n.am; }], ['Giờ nên chọn', function (n) { var g = gioDau(n); return g ? '<b style="color:var(--son);font-size:17px">' + esc(g.canChi) + '</b><br>' + esc(g.luc) + '<br>' + (g.dau || '') + ' ' + sao(g.sao) : 'Chưa có'; }], ['Hướng', function (n) { var g = gioDau(n); return g && g.huong && g.huong.length ? '<b style="color:var(--hg)">' + esc(soHuong(g.huong)) + '</b>' : 'Chưa có'; }], ['Khắc tốt', function (n) { var g = gioDau(n); return g && g.khac.length ? '<span style="color:var(--kh);font-weight:600">' + g.khac.map(function (k) { return k.id + ' ' + esc(k.luc.replace('-', '–')); }).join('<br>') + '</span>' : 'Không có'; }],
      ['Các giờ', function (n) { return ['💎', '🥇', '🥈', ''].map(function (x) { var s = dem(n, x); return s ? s + ' giờ ' + (x || 'không dấu') : ''; }).filter(Boolean).join('<br>') || 'Chưa có'; }], ['Thần Sát', function (n) { return 'Trực ' + esc(n.truc) + '<br>Sao ' + esc(n.tu) + '<br>' + esc(n.hd); }], ['Màu', function (n) { return n.mau.map(function (m) { return esc(m.mau) + (n.mau.length > 1 ? ' ' + m.tuoi : ''); }).join('<br>') || 'Không ghi'; }], ['Điểm', function (n) { return '<b>' + n.diem.toFixed(1).replace('.', ',') + '</b>'; }], ['Lưu ý', function (n) { return n.bao.concat(n.giua ? [n.giua] : [], n.dq && n.dq.xau ? ['Đại Quái chưa có giờ hợp'] : []).map(esc).join('<br>') || 'Không có'; }]];
    var d = moTam('<div class="sob"><table>' + H.map(function (r) { return '<tr><td>' + r[0] + '</td>' + l.map(function (n) { return '<td>' + r[1](n) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>', { tieude: 'So ' + l.length + ' ngày', lop: 'day2', chan: '<div class="haint" style="margin:0"><button class="phu" id="s-in">' + I('in') + 'In các ngày này</button><button class="phu" id="s-gui">' + I('gui') + 'Chia sẻ</button></div>' });
    $('#s-in', d).onclick = function () { dongRoi(chonIn); }; $('#s-gui', d).onclick = function () { dongRoi(function () { gui(c); }); };
  }

  // ───── Chuyên sâu ─────
  var haoSvg = function (h) { return h ? '<svg viewBox="0 0 34 40" aria-hidden="true">' + h.map(function (x, i) { var y = i * 7 + (i > 2 ? 1 : 0); return x ? '<rect x="0" y="' + y + '" width="34" height="4"/>' : '<rect x="0" y="' + y + '" width="14" height="4"/><rect x="20" y="' + y + '" width="14" height="4"/>'; }).join('') + '</svg>' : ''; };
  function chuyenSau(j) {
    tinh('chiTiet', j).then(function (c) {
      if (!c) return; var the = 'ts', gk = 0, gd = 0; c.dq.forEach(function (x, i) { if (x.chon && x.hang === 'A' && !c.dq[gd].chon) gd = i; });
      var tenT = [['ts', 'Thần Sát'], ['gio', '12 giờ'], ['km', 'Kỳ Môn'], ['dq', 'Đại Quái']];
      var d = moTam('<div class="doi" role="tablist" style="position:sticky;top:-14px;z-index:3">' + tenT.map(function (t) { return '<button role="tab" data-t="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="cs-nd" style="padding-top:14px"></div>', { lop: 'day2', trong: 'cs', tieude: esc(c.thu) + ', ' + c.duong + ' ' + c.dau + '<small>Âm lịch ' + c.am + ', ngày ' + esc(c.canChi) + ', tháng ' + esc(c.thangCC) + '</small>' });
      var ve = function () { $$('[data-t]', d).forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === the); }); $('#cs-nd', d).innerHTML = { ts: csTS, gio: csGio, km: csKM, dq: csDQ }[the](c, the === 'km' ? gk : gd); };
      d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.t) { the = b.dataset.t; ve(); $('.dn2', d).scrollTop = 0; var z = $('.cuon [aria-pressed=true]', d); if (z) z.parentNode.scrollLeft = z.offsetLeft - 60; } else if (b.dataset.g) { if (the === 'km') gk = +b.dataset.g; else gd = +b.dataset.g; var s = $('.cuon', d).scrollLeft; ve(); $('.cuon', d).scrollLeft = s; } });
      var u = c.km.map(function (x) { return x.dau; }); ['🥈', '🥇', '💎'].forEach(function (x) { if (u.indexOf(x) >= 0) gk = u.indexOf(x); }); ve();
    }, function () { bao('Chưa mở được phần này, bạn thử lại'); });
  }
  var so1 = function (x) { return String(Math.round(x * 10) / 10).replace('.', ','); };
  function csTS(c) {
    var t = c.ts, d = c.diem, tt = { GOOD: 'hợp việc này', KY: 'kỵ việc này', LOAI: 'kỵ đúng việc này' };
    var mucTT = function (n, x) { return '<h3>' + n + ' ' + esc(x.ten) + '</h3><p class="mt">' + esc(x.muc) + (tt[x.tt] ? ', ' + tt[x.tt] : '') + '</p><p><b>Nên:</b> ' + esc(x.nghi) + '</p><p><b>Kỵ:</b> ' + esc(x.ky) + '</p>' + (x.ghi ? '<p class="mt">Ngoại trừ áp dụng: ' + esc(x.ghi) + '</p>' : ''); };
    var dsSao = function (l) { return '<ul class="saodl">' + (l.map(function (s) { return '<li class="' + (s.ky ? 'x' : '') + '"><b>' + esc(s.ten) + '</b>' + (s.ky === 'viec' ? ' (kỵ đúng việc)' : '') + (s.y ? ': ' + esc(s.y) : '') + '</li>'; }).join('') || '<li>Không có</li>') + '</ul>'; };
    return '<h3>Điểm cao cấp ' + so1(d.tong) + '</h3><p class="mt">Thần Sát ' + so1(d.ts) + (d.dq >= 0 ? ' cộng ' : ' trừ ') + Math.abs(d.dq) + ' của Đại Quái (bậc ' + d.bac + ')' + (d.hang ? '. Hạng ' + d.hang + ' trên ' + d.trong + ' ngày đạt trong tháng' : '') + '. Điểm chỉ để xếp thứ tự.</p>' + d.phan.map(function (x) { return '<div class="thanhd"><span>' + x[0] + '</span><i class="' + (x[1] < 0 ? 'am' : '') + '" style="width:' + Math.min(100, Math.abs(x[1]) / 22 * 100) + '%"></i><b>' + so1(x[1]) + '</b></div>'; }).join('') +
      '<h3>Thiên khí</h3><dl class="dl">' + [['Tiết khí', c.tiet + ' (tháng ' + c.thangTK + ')'], ['Chính Ngọ', c.ngo], ['Đạo của ngày', t.hd], ['Đổng Công', t.dc], ['TC-ĐC', t.tc], ['Tam Đại Kiết Tinh', t.tamDai || 'Không'], ['Tam Nương', t.tamNuong ? 'Phạm' : 'Không'], ['Đại Nguyệt Kỵ', t.nguyetKy ? 'Phạm' : 'Không'], ['Kim Thần, Sát chủ, Thọ tử', t.ktts || 'Không']].filter(function (x) { return x[1]; }).map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]) + '</dd>'; }).join('') + '</dl>' + (t.dcY ? '<p style="margin-top:8px"><b>Lời Đổng Công:</b> ' + esc(t.dcY) + '</p>' : '') +
      '<h3>Nhân khí</h3><dl class="dl">' + t.nhan.map(function (n) { return '<dt>Tuổi ' + n.tuoi + '</dt><dd>Nạp âm ' + esc(n.nap) + '<br>Chi ' + esc(n.chi) + '</dd>'; }).join('') + '</dl>' + (t.bao.length ? '<ul class="dsbao">' + t.bao.map(function (x) { return '<li class="x">' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      mucTT('Trực', t.truc) + mucTT('Sao', t.tu) + '<h3>Sao tốt</h3>' + dsSao(t.tot) + '<h3>Sao xấu</h3>' + dsSao(t.xau) + '<p class="mt" style="margin-top:8px">Trọng lượng sao liên quan việc này: tốt ' + t.totW + ', xấu ' + t.xauW + '.' + (t.coTamDai ? ' Ngày có Tam Đại nên sao xấu không bị trừ điểm.' : '') + '</p>';
  }
  function csGio(c) {
    return '<table class="b12"><tr><th>Giờ</th><th>Lạc Việt, Mai Hoa</th><th>Đạo, Quý Nhân</th></tr>' + c.gio.map(function (g) { return '<tr class="' + (g.dat ? '' : 'hong') + '"><td><b style="color:var(--son)">' + esc(g.cc) + '</b>' + (g.dau ? ' ' + g.dau : '') + '<small>' + esc(g.luc) + '</small>' + sao(g.sao) + '</td><td><span class="' + (g.lvTot ? 't' : '') + '">' + esc(g.lv) + '</span><small class="' + (g.mhTot ? 't' : '') + '">' + esc(g.mh) + '</small></td><td><span class="' + (g.hdTot ? 't' : '') + '">' + esc(g.hd) + '</span>' + (g.qn ? '<small class="t">' + esc(String(g.qn).replace('QN', 'Quý Nhân')) + '</small>' : '') + (g.loai ? '<small class="x">Loại: ' + esc(g.loai) + '</small>' : !g.dat ? '<small>Chưa đạt phương pháp nào</small>' : '') + (g.nho ? '<small class="t">Tốt nhờ ' + esc(g.nho) + '</small>' : '') + '</td></tr>'; }).join('') + '</table><p class="mt" style="margin-top:10px">Chữ xanh là mục tốt. Giờ mờ là giờ không được chọn, có ghi lý do.</p>';
  }
  var chipGio = function (l, i) { return '<div class="cuon" role="group" aria-label="Chọn giờ" style="margin-inline:-16px;padding-inline:16px">' + l.map(function (x, k) { return '<button class="v" data-g="' + k + '" aria-pressed="' + (k === i) + '">' + (x.dau ? x.dau + ' ' : '') + esc(x.cc) + '</button>'; }).join('') + '</div>'; };
  function csKM(c, i) {
    var x = c.km[i]; if (!x) return '<div class="trong"><b>Chưa có giờ nào để lập bàn</b></div>'; var b = x.ban;
    var h = chipGio(c.km, i) + (c.kmNgay ? '<div class="bao">' + I('bao') + '<span>Kỳ Môn kỵ cả ngày: ' + esc(c.kmNgay) + '. Ngày vẫn giữ theo Thần Sát.</span></div>' : x.ky ? '<div class="bao">' + I('bao') + '<span>Kỳ Môn kỵ giờ này: ' + esc(x.lyDo) + '.</span></div>' : '');
    x.huong.forEach(function (g) { h += '<div class="hgkm"><b>' + esc(g.ten) + '</b>, ' + esc(g.hang) + '<br>Cửa ' + esc(g.cua) + ', ' + esc(g.cach) + '. ' + esc(g.dong) + '.' + (g.loi ? '<br><span class="mt">Lưu ý: ' + esc(g.loi) + '</span>' : '') + '</div>'; });
    if (x.cao) h += '<p style="margin-top:10px">' + esc(x.cao) + '.</p>'; if (x.boHac) h += '<p class="mt" style="margin-top:8px">' + esc(x.boHac) + '.</p>'; if (x.cat) h += '<p class="mt" style="margin-top:8px">' + esc(x.cat) + '.</p>';
    if (b) h += '<h3>' + esc(b.cuc) + (b.nguyen ? ', ' + esc(b.nguyen.toLowerCase()) : '') + '</h3><p class="mt">Trực phù ' + esc(b.phu) + ', Trực sử ' + esc(b.su) + '. Không vong ' + esc(b.vong) + '.' + (b.doi ? ' Bàn đổi lúc ' + esc(b.doi) + '.' : '') + '</p><div class="ban">' + b.o.map(function (o) { return '<div class="' + (o.chon ? 'c' + o.chon : o.huong === 'Giữa' ? 'g' : '') + '">' + (o.than ? '<span>' + esc(o.than) + '</span>' : '') + (o.sao ? '<span>' + esc(o.sao) + '</span>' : '') + (o.cua ? '<strong>' + esc(o.cua) + '</strong>' : '') + '<span>' + (o.T ? 'T: <b>' + esc(o.T) + '</b><br>' : '') + 'Đ: <b>' + esc(o.D) + '</b></span><small>' + esc(o.huong) + ' ' + o.so + (o.nhan.length ? '<br>' + esc(o.nhan.join(', ')) : '') + '</small></div>'; }).join('') + '</div><p class="mt" style="margin-top:9px">Nam ở phía trên. Trong mỗi cung: thần, sao, cửa, can thiên bàn (T), can địa bàn (Đ). Ô nền vàng là hướng tốt nhất, ô viền vàng là hướng thứ hai.</p>';
    return h;
  }
  function csDQ(c, i) {
    if (!c.dq.length) return '<div class="trong"><b>Đại Quái chưa có giờ nào hợp</b>' + (c.dqGhi ? esc(c.dqGhi.chu) : '') + '</div>';
    var x = c.dq[i], cap = function (l) { return '<ul class="tt">' + l.map(function (s) { var k = s.indexOf(':'); return '<li><b>' + esc(s.slice(0, k)) + '</b>: ' + (/phạm kỵ/.test(s) ? '<span class="x">' : /không giao/.test(s) ? '<span class="n">' : '<span>') + esc(s.slice(k + 1).trim()) + '</span></li>'; }).join('') + '</ul>'; };
    var h = chipGio(c.dq.map(function (z) { return { cc: z.cc + ' ' + z.hang, dau: '' }; }), i) + '<h3>Giờ ' + esc(x.cc) + ', ' + esc(x.ten.replace(/ · /g, ', ').toLowerCase()) + '</h3>' + (x.y ? '<p>' + esc(x.y.charAt(0).toUpperCase() + x.y.slice(1)) + '.</p>' : '') + (x.chon ? '' : '<p class="mt">Giờ này hợp Đại Quái nhưng không nằm trong các giờ tốt theo Thần Sát.</p>') +
      '<div class="tru" style="margin-top:10px">' + x.tru.map(function (t) { return '<div><div class="t">' + t.ten + '</div><div class="cc">' + esc(t.cc) + '</div><div class="haov"><span style="width:12px"></span>' + haoSvg(t.hao) + '<b>' + t.hanh + '<br>' + t.van + '</b></div><div class="q">' + esc(t.que) + '</div><div class="mt" style="font-size:13px">' + esc(t.vai) + '</div></div>'; }).join('') + '</div><p class="mt" style="margin-top:7px">Bên cạnh quẻ: số trên là ngũ hành, số dưới là quái vận.</p>' +
      '<h3>Cách cục</h3><ul class="tt">' + x.dong.map(function (s) { return '<li class="' + (/Chưa lên|phạm kỵ/i.test(s) ? 'x' : '') + '">' + esc(s) + '</li>'; }).join('') + '<li class="n">Điểm 6 trụ ' + x.diem6 + ', Giờ–Ngày ' + x.diemGN + '</li></ul>';
    if (x.gio) h += '<h3>Tương tác giữa các trụ</h3><p class="gop">Thiên, trong nhật khóa</p>' + cap(x.gio.thien.concat(x.nen ? x.nen.thien : [])) + '<p class="gop">Nhân, với Tuổi</p>' + cap(x.gio.nhan.concat(x.nen ? x.nen.nhan : [])) + (x.gio.dia.length ? '<p class="gop">Địa, với Tọa</p>' + cap(x.gio.dia.concat(x.nen ? x.nen.dia : [])) : '') + '<p class="gop">Kết luận</p><p>' + esc(x.gio.ket.concat(x.nen ? x.nen.ket.filter(function (z) { return z !== '-'; }) : []).join('. ')) + '.</p>';
    return h;
  }

  // ───── Đã lưu ─────
  function luuLich() {
    var l = kho.doc('luu', []), k = KQ.kq, ma = JSON.stringify([KQ.don, KQ.cai]), i = -1; l.forEach(function (x, z) { if ((KQ.id && x.id === KQ.id) || x.ma === ma) i = z; });
    var cu = i >= 0 ? l.splice(i, 1)[0] : null; KQ.id = cu ? cu.id : Date.now(); if (cu && !soChon() && !KQ.daMo) KQ.chon = cu.chon || {}; KQ.daMo = true;
    l.unshift({ id: KQ.id, ma: ma, luc: Date.now(), don: KQ.don, cai: KQ.cai, chon: KQ.chon, ten: k.viec, phu: thangChu(KQ.don) + ' năm ' + k.nam + '. Tuổi ' + KQ.don.births.join(' và ') + ', ' + k.noi, so: [KQ.kq.thangs.reduce(function (a, t) { return a + t.chinh.length; }, 0), KQ.kq.thangs.reduce(function (a, t) { return a + t.n1; }, 0)] });
    kho.ghi('luu', l.slice(0, 60));
  }
  function veLuu() {
    var l = kho.doc('luu', []), p = function (t) { var d = new Date(t), z = function (n) { return (n < 10 ? '0' : '') + n; }; return z(d.getHours()) + ':' + z(d.getMinutes()) + ' ngày ' + z(d.getDate()) + '/' + z(d.getMonth() + 1) + '/' + d.getFullYear(); };
    $('#trang-luu').innerHTML = '<h2 class="trangh">Các lần đã xem</h2><p class="ghi" style="margin-top:0">Lưu trên máy này, tối đa 60 lần gần nhất, kèm các ngày bạn đã chọn.</p>' + (l.length ? l.map(function (x) { var c = Object.keys(x.chon || {}).filter(function (j) { return x.chon[j]; }).length; return '<div class="the muclu"><button class="vao" data-vao="' + x.id + '"><b>' + esc(x.ten) + '</b><span>' + esc(x.phu) + '</span><span>' + x.so[0] + ' ngày' + (x.so[1] ? ', ' + x.so[1] + ' ngày 💎' : '') + (c ? ', đã chọn ' + c : '') + '</span><span style="font-size:14px">' + p(x.luc) + '</span></button><button class="xoa" data-xoa="' + x.id + '" aria-label="Xóa lần xem này">' + I('xoa') + '</button></div>'; }).join('') + '<button class="phu" data-xoahet style="width:100%;margin-top:14px">Xóa tất cả</button>' : '<div class="trong"><b>Chưa có lần xem nào</b>Mỗi lần xem ngày sẽ được giữ ở đây.</div>');
  }
  $('#trang-luu').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; var l = kho.doc('luu', []), d = b.dataset;
    if (d.vao) { var x = l.filter(function (z) { return String(z.id) === d.vao; })[0]; if (x) { nhapLai(x.don); chay(x.don, { cai: x.cai, chon: x.chon, id: x.id }); } }
    if (d.xoa) { var v = l.filter(function (z) { return String(z.id) !== d.xoa; }); kho.ghi('luu', v); if (KQ && String(KQ.id) === d.xoa) KQ.id = null; veLuu(); }
    if ('xoahet' in d) { if (b.dataset.chac) { kho.ghi('luu', []); veLuu(); } else { b.dataset.chac = 1; b.textContent = 'Bấm lần nữa để xóa tất cả'; b.style.color = 'var(--xau)'; } }
  });
  function nhapLai(d) {
    P.viec = d.viec; P.kmNo = d.kmNo ? 1 : 0; P.nam = d.year; P.lich = d.solar ? 'duong' : 'am'; P.caNam = !!d.allYear || !!(d.solar && d.solar.length === 12); P.thang = P.caNam ? [] : (d.solar || d.months || []).slice(); P.t1 = String(d.births[0]); P.t2 = d.births[1] ? String(d.births[1]) : ''; P.re = d.sex && d.sex[0] === 'nu' ? 1 : 0; P.goal = d.goal; P.noi = [d.loc.name, d.loc.lng]; P.toa = d.toa === null || d.toa === undefined ? '' : String(d.toa).replace('.', ','); P.khung = (d.khung || []).slice(); vePhieu(); luuPhieu();
  }

  // ───── Hướng dẫn, cài đặt ─────
  function veHd() { var t = $('#trang-huongdan'); if (t.firstChild) return; t.innerHTML = '<h2 class="trangh">Hướng dẫn và nguồn</h2><div class="the hd" style="margin-top:12px">' + HD.map(function (x, i) { return '<details' + (i ? '' : ' open') + '><summary>' + x[0] + '</summary><div class="nd">' + x[1] + '</div></details>'; }).join('') + '</div><p class="canchan">Xem Ngày Cao Cấp ' + BAN + ', dùng phần tính của bot xem ngày ' + DS.bot + '.<br>Kết quả để tham khảo khi sắp xếp công việc.</p>'; }
  $('#nut-cai').onclick = function () {
    var km = (CAI.km || '').split('|'), o = function (id, n, l, v) { return '<label style="display:block;margin-top:12px"><span class="nhan">' + n + '</span><select class="o" data-c="' + id + '" style="font-size:16px">' + l.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select></label>'; };
    var d = moTam('<span class="nhan">Giao diện</span><div class="doi" role="radiogroup">' + [['', 'Theo máy'], ['light', 'Sáng'], ['dark', 'Tối']].map(function (x) { return '<button role="radio" data-gd="' + x[0] + '" aria-checked="' + (CAI.giaodien === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div><p class="nhom">Cách tính, dành cho Thầy</p><p class="ghi" style="margin:0">Để mặc định thì kết quả giống bot. Đổi xong, bấm Xem ngày tốt để tính lại.</p>' + DS.km.map(function (k, i) { return o('km' + i, 'Kỳ Môn, ' + k.ten, k.chon, km[i] || k.mac); }).join('') + o('hang', 'Kỳ Môn, lọc giờ từ mức', HANG, CAI.hang || 0) + '<p class="ghi" style="margin:4px 0 0">Áp dụng ngay, chỉ lọc giờ trên màn hình kết quả.</p>' + o('muc', 'Đại Quái, mức lọc', DS.muc, CAI.muc || 'co-ban') + '<button class="phu" id="c-md" style="width:100%;margin-top:16px">Về mặc định giống bot</button><p class="ghi" id="c-kho"></p>', { tieude: 'Cài đặt' });
    var luu = function () { kho.ghi('cai', CAI); };
    d.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if ('gd' in b.dataset) { CAI.giaodien = b.dataset.gd; if (CAI.giaodien) document.documentElement.dataset.theme = CAI.giaodien; else delete document.documentElement.dataset.theme; $$('[data-gd]', d).forEach(function (x) { x.setAttribute('aria-checked', x === b); }); luu(); } if (b.id === 'c-md') { CAI.km = ''; CAI.muc = ''; luu(); datKM(0); $('[data-c=hang]', d).value = '0'; DS.km.forEach(function (k, i) { $('[data-c=km' + i + ']', d).value = k.mac; }); $('[data-c=muc]', d).value = 'co-ban'; bao('Đã về mặc định'); } });
    d.addEventListener('change', function (e) { var c = e.target.dataset.c; if (!c) return; if (c === 'hang') { datKM(+e.target.value); return; } var v = DS.km.map(function (k, i) { return $('[data-c=km' + i + ']', d).value; }), mac = DS.km.map(function (k) { return k.mac; }).join('|'); CAI.km = v.join('|') === mac ? '' : v.join('|'); var m = $('[data-c=muc]', d).value; CAI.muc = m === 'co-ban' ? '' : m; luu(); });
  };

  // ───── Chuyển trang ─────
  function dinhTuyen() {
    var h = location.hash.replace('#', '') || 'xem', kq = h === 'ketqua'; if (kq && !KQ) { h = 'xem'; kq = false; history.replaceState(null, '', '#xem'); } if (['xem', 'ketqua', 'luu', 'huongdan'].indexOf(h) < 0) h = 'xem';
    var rong = window.matchMedia('(min-width:1040px)').matches, x = $('#trang-xem'); x.hidden = !(h === 'xem' || kq); $('#trang-luu').hidden = h !== 'luu'; $('#trang-huongdan').hidden = h !== 'huongdan';
    x.classList.toggle('haicot', !!KQ && rong); $('#homnay').hidden = kq; $('#phieu').hidden = kq && !rong; $('#ketqua').hidden = !(KQ && (kq || rong));
    if (h === 'luu') veLuu(); if (h === 'huongdan') veHd();
    $$('#duoi a').forEach(function (a) { var t = a.hash.slice(1); if (t === h || (t === 'xem' && kq)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    var ax = $('#duoi a'); ax.href = KQ && (h === 'luu' || h === 'huongdan') ? '#ketqua' : '#xem';
    if (dinhTuyen.cu !== h) { if (dinhTuyen.cu === 'ketqua') dinhTuyen.y = dinhTuyen.y2; window.scrollTo(0, kq && dinhTuyen.y ? dinhTuyen.y : 0); } dinhTuyen.cu = h;
  }
  window.addEventListener('scroll', function () { if (dinhTuyen.cu === 'ketqua' && location.hash === '#ketqua') dinhTuyen.y2 = window.scrollY; }, { passive: true });
  window.matchMedia('(min-width:1040px)').addEventListener('change', dinhTuyen);

  // ───── Mở trang ─────
  if (!P.nam) P.nam = gioVN().nam;
  vePhieu(); dinhTuyen();
  // Ngày dương đổi lúc 0h, còn ngày âm, Can Chi, tiết đổi từ 23h (giờ Tý), theo giờ Việt Nam. Trang mở sẵn thì tự đổi khi qua hai mốc này.
  var tuDat = '', mocNgay = '';
  function veHomNay() {
    var g = gioVN(), qua23 = g.gio >= 23, moc = [g.nam, g.thang, g.ngay, qua23].join('-'); if (moc === mocNgay) return; mocNgay = moc;
    var x = new Date(Date.UTC(g.nam, g.thang - 1, g.ngay + (qua23 ? 1 : 0)));
    tinh('homNay', x.getUTCFullYear(), x.getUTCMonth() + 1, x.getUTCDate()).then(function (r) {
      if (moc !== mocNgay) return; var t = $('#hn-to'); $('i', t).textContent = g.thu; $('strong', t).textContent = g.ngay; $('small', t).textContent = g.thang + '/' + g.nam;
      $('#hn-chu').innerHTML = (qua23 ? 'Từ 23h đã sang ngày mới, âm lịch <b>' : 'Hôm nay âm lịch <b>') + r.am + '</b>, ngày <b>' + esc(r.canChi) + '</b>, tiết ' + esc(r.tiet) + '.';
      if (!P.caNam && !P.t1 && (!P.thang.length || tuDat === P.lich + P.nam + '|' + P.thang.join())) { P.nam = r.namAm; var k = r.ngayAm > 15 ? r.thangAm + 1 : r.thangAm; if (k > 12) { k = 1; P.nam++; } P.thang = [String(k)]; tuDat = P.lich + P.nam + '|' + P.thang.join(); veNam(); }
    }, function () { if (moc !== mocNgay) return; mocNgay = ''; $('#hn-chu').textContent = 'Chưa tải được phần tính. Bạn kiểm tra mạng rồi tải lại trang.'; });
  }
  veHomNay(); setInterval(veHomNay, 15000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) veHomNay(); });
  window.addEventListener('pageshow', veHomNay);
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', function () {
    var co = !!navigator.serviceWorker.controller; navigator.serviceWorker.register('sw.js').catch(function () {});
    navigator.serviceWorker.addEventListener('controllerchange', function () { if (co) { co = false; if (!KQ && !tam.length) location.reload(); else bao('Có bản mới, mở lại trang để dùng'); } });
  });
})();
