/* Cầu nối giữa phần tính của bot (loi-*.js) và giao diện. Không có luật xem ngày ở đây: chỉ gọi hàm của bot rồi xếp kết quả thành dữ liệu cho màn hình. */
var XN = (function () {
  var D = null, R = null, NGAY = {};
  var P8 = { 'ĐB': 'Đông Bắc', 'ĐN': 'Đông Nam', 'TN': 'Tây Nam', 'TB': 'Tây Bắc' };
  var huong = function (s) { return P8[s] || s || ''; };
  var chu = function (h) { return String(h || '').replace(/<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); };
  var dd = function (n) { return (n < 10 ? '0' : '') + n; };

  /** Đơn xem ngày: cùng dạng với đơn của bot (draft). c: cài đặt { km:[4 mục], muc } */
  function don(d, c) {
    c = c || {};
    P_CAI.DQ_MUC_CC = c.muc || ''; P_CAI.KM_CHON = c.km || ''; P_CAI.KM_ON = c.kmTat ? 'off' : 'on';
    var x = { mode: 'cc', viec: d.viec, year: d.year, allYear: !!d.allYear, months: d.allYear ? [] : (d.months || []).map(String), births: d.births.slice(), loc: { name: d.loc.name, lng: d.loc.lng },
      toa: d.toa === '' || d.toa === undefined ? null : d.toa, goal: d.goal, khung: d.khung || [] };
    if (d.solar && d.solar.length) { x.solar = d.solar.map(String); x.allYear = false; x.months = []; }
    if (d.sex && d.sex.length === d.births.length) x.sex = d.sex.slice();
    if (d.kmNo && d.viec === 'cau_tai') x.kmNo = 1;
    GTV_ghi_(x); x.km = KMX_snap_();
    return x;
  }

  function dauNgay(o) { return o.kc.length ? '💎' : o.kx.length ? '🥇' : o.kb.length ? '🥈' : ''; }
  function co(l, chi) { return (l || []).some(function (b) { return b.chi === chi; }); }

  /** Một giờ, đủ mọi điều bot ghi ở bản khách. */
  function gio(o, h) {
    var k = o.km ? o.km[h.chi] : null, s = DQX_sao_(o, h), dq = null, dh = o.km ? o.dh : o.kc;
    var x = { chi: h.chi, canChi: h.canChi, luc: HR_span_(h.start, h.end), tu: h.start, den: h.end, dau: co(o.kc, h.chi) ? '💎' : co(o.kx, h.chi) ? '🥇' : co(o.kb, h.chi) ? '🥈' : '',
      sao: s.tong, saoTS: h.stars, saoDQ: s.dq, saoKM: s.km, truoc: h.chon === 'truoc', sau: h.gt ? h.gt.sau : '', nho: h.pp ? h.pp.slice() : [], khac: h.khac.map(function (z) { return { id: z.id, luc: z.time }; }) };
    if (co(dh, h.chi)) { for (var i = 0; i < o.hs.length; i++) if (o.hs[i].chi === h.chi) { dq = o.hs[i]; break; } }
    if (dq) x.dq = { muc: DQX_muc1_(dq), y: DQX_yNghia_(dq), kem: !!(k && k.ky) };
    if (k) {
      x.hang = k.ky ? 0 : k.hang;                                 // mức Kỳ Môn của giờ, cho bộ lọc: 2 Khá, 3 Đại cát, 4 Thượng cát
      x.kmKy = k.ky && !k.kyNgay.length ? k.lyDo.join(', ') : ''; x.kmKyNgay = !!(k.ky && k.kyNgay.length);
      x.huong = k.huong.map(function (z) { return { ten: z.ten, ghi: KMX_ghi_(z) }; });
      x.cat = x.huong.length || x.dau === '💎' || x.dau === '🥇' ? KMX_cat_(k) : '';
    }
    return x;
  }
  function ghiDQ(o, rows) {                                     // câu Đại Quái cuối ngày, cùng điều kiện với bot
    var dh = o.km ? o.dh : o.kc; if (dh.length) return null;
    if (o.t === 'X') return { xau: true, chu: 'Đại Quái chưa có giờ nào hợp tuổi' + (o.coToa ? ' và Tọa' : '') + (o.lyDo ? ' (' + o.lyDo + ')' : '') + '. Ngày vẫn đạt Thần Sát, nên dùng ' + (rows.some(function (h) { return h.chon; }) ? 'giờ ghi “nên chọn trước”' : 'các giờ ' + (o.kx.length ? '🥇' : o.kb.length ? '🥈' : 'tốt')) + ' ở trên.' };
    var t = DQX_dqNgoai_(o); return { xau: false, chu: /^chưa/.test(t) ? 'Đại Quái ' + t : t.charAt(0).toUpperCase() + t.slice(1) };
  }
  function ngay(o, nhom) {
    var e = o.e, d = e.day, rows = e.hours.chosen.slice().sort(DQX_byTime_), am = String(d.lunarStr).split('/');
    NGAY[e.jdn] = o;
    return { jdn: e.jdn, nhom: nhom, thu: d.dayOfWeek, duong: d.solarStr, am: am[0] + '/' + am[1], namAm: am[2], canChi: d.dayCanChi, dau: dauNgay(o), diem: o.cc, ky: DQX_kyViec_(o),
      len: o.duaLen || '', gio: rows.map(function (h) { return gio(o, h); }), giua: o.km && rows.length ? KMX_giuaNha_(o.km[rows[0].chi]) : '',
      tai: huong(d.taiThan), hy: huong(d.hyThan), hac: huong(d.hacThan),
      mau: (e.nhan || []).filter(function (x) { return x.color && String(x.color).trim(); }).map(function (x) { return { tuoi: x.birth, mau: String(x.color).trim(), ten: PDF_color_(x.color) }; }),
      bao: e.warns.slice(), tiet: DQX_giaoTiet_(e.jdn), dq: ghiDQ(o, rows), bo: DQX_boGioText_(o), truc: e.truc.name, tu: e.tu.name, hd: d.hoangDaoInfo.name };
  }

  /** Chạy một đơn. Trả dữ liệu cho trang kết quả. */
  function chay(d, c) {
    D = don(d, c); NGAY = {}; R = DQX_cc_(D, D.loc); R.tk = DQX_toaXet_(D, D.loc, R);
    var toa = DQX_toaInfo_(D.toa), sat = R.meta && R.meta.sat && D.toa !== null ? R.meta.sat : '';
    var th = R.months.map(function (m) {
      var ghi = '';
      if (!m.main.length) ghi = m.s3.length ? 'thieu' : 'khong';
      else if (R.km && !m.s1.length && !(m.sk.length && m.main[0] !== m.sk[0])) ghi = m.sk.length ? 'khongkc' : 'khongdau';
      return { key: m.key, ten: m.label.replace(' (đã quy đổi)', ''), ghi: ghi, kyCuoi: m.kyCuoi, tong: m.m.total, n1: m.s1.length, n2: m.sk.length, n3: m.s2.length, chinh: m.main.map(function (o) { return ngay(o, 'chinh'); }), them: m.s3.map(function (o) { return ngay(o, 'them'); }), bo: DQX_boNgayText_(m, false), boThem: DQX_boNgayText_(m, 'chi') };
    });
    return { viec: RN_viecLabel_(D.viec), goal: DQX_goalLabel_(D), nam: D.year, namCC: RN_yearCanChi_(D.year), thang: RN_monthsText_(CODE_params_(D, D.loc)).replace(', đã quy đổi sang âm lịch', ''),
      tuoi: D.births.map(function (b) { var i = DQ.getYearCanChiInfo(b); return { nam: b, cc: i.canChi, nap: i.lacThuNapAm }; }), queTuoi: (R.meta && R.meta.queTuoi) || '', re: D.sex ? D.births[D.sex.indexOf('nam')] || null : null,
      toa: toa ? DQX_toaText_(D.toa) : '', noi: D.loc.name, khung: RN_khungText_({ khung: D.khung }), canhNam: chu(YK_dayLine_(DQX_botViec_(D.viec), D.births, D.sex, D.year)).replace(/^⚠️ /, ''),
      canhToa: sat ? 'Năm ' + D.year + ' Tọa ' + DQX_fmtDeg_(D.toa) + ' phạm ' + sat + ': kiêng động thổ, tu tạo ở hướng Tọa này.' : '', dongTho: DQX_botViec_(D.viec) === 'dong_tho', canhDQ: (DQX_toaCau_(D, R.tk, 'cc')) || DQX_tuoiToaCau_(D), boToa: !!(R.tk && R.tk.gio), viecToa: !!DQX_VIEC_TOA[D.viec],
      luat4: R.km ? DQX_chuLuat_(R.params.gv) + ' ' + DQX_CHU6 : '', nghiaHuong: R.km ? KMX_nghiaHuong_(D) + '.' : '', km: R.km ? KMX_chonText_(R.km) : '', kmViec: R.km ? KM_().K.viecTheo(KMX_viec_(D)).ten : '', muc: DQX_MUC_LABEL[R.muc],
      capTuoi: chu(DQX_capTuoiText_(D)), luatGio: GTV_giaiThich_(D.viec), thangs: th };
  }

  // ───── Chuyên sâu một ngày ─────
  function banKM(k) {                                          // bàn chín cung của một giờ, lấy chính bàn bot đã dùng để chọn hướng
    var r = k && k.r; if (!r || !r.ban || !r.m) return null;
    var m = r.m, b = r.ban, K = k.cx.K, ti = function (s) { return String(s || '').replace(/Tỵ/g, 'Tị'); }, bo = function (s) { return String(s || '').replace('Thiên ', ''); }, chon = {};
    var thu = b.heThong === 'lacthu' ? [4, 9, 2, 3, 5, 7, 8, 1, 6] : [2, 7, 4, 3, 5, 9, 8, 1, 6];
    k.huong.forEach(function (h, i) { chon[h.x.so] = i + 1; });
    return { cc: ti(m.tru.hour.can + ' ' + m.tru.hour.chi), cuc: (m.isDuong ? 'Dương' : 'Âm') + ' độn ' + b.ju.soCuc + ' cục', nguyen: b.ju.nguyenName || '', phu: bo(b.zhiFu.sao), su: m.cuaDong ? 'cửa đóng' : 'cửa ' + m.cuaTrucSu, vong: ti(b.tuanThu.khongVong.join(', ')),
      doi: r.doiBan ? K.gioPhut(r.doiBan.luc) : '', o: thu.map(function (c) {
        var p = b.palaces[c - 1], n = [], x = { so: c, chon: chon[c] || 0 };
        if (c === 5 && m.giua) { if (m.trucPhu === 5) n.push('Trực phù'); if (m.suQuaGiua) n.push('Trực sử đếm tới'); x.sao = bo(m.giua.sao); x.cua = m.giua.cua || '-'; x.T = ti(m.giua.T); x.D = ti(m.giua.D); x.huong = 'Giữa'; }
        else if (c === 5) { x.D = ti(p.diaBan); x.huong = 'Giữa'; n.push('gửi cung ' + m.ky); }
        else { var q = m.cung[c]; if (c === m.trucPhu) n.push('Trực phù'); if (c === m.trucSu) n.push('Trực sử'); if (q.vong) n.push('Không vong'); if (p.isDichMa) n.push('Dịch mã');
          x.than = q.than; x.sao = q.sao.map(bo).join(', '); x.cua = q.cua || 'Đóng'; x.T = ti(q.T.join(', ')); x.D = ti(q.D.join(', ')); x.huong = q.huong; }
        x.nhan = n; return x;
      }) };
  }
  function kmGio(k) {
    if (!k) return null;
    var H = k.cx.K.HANG, x = { ky: k.ky, lyDo: k.lyDo.join(', '), ban: banKM(k), huong: [], boHac: k.boHac ? k.boHac.ten + ' (' + H[k.boHac.hang] + ') bỏ vì trùng Hạc Thần' : '', cat: KMX_cat_(k) };
    if (!k.ky) {
      x.huong = k.huong.map(function (h) { var q = KMX_chiTiet_(k, h); return { ten: h.ten, hang: q.hang, cua: q.cua, cach: q.cach, loi: [q.luuY, KMX_ghi_(h)].filter(Boolean).join('; '), dong: q.dong }; });
      if (!x.huong.length) x.cao = k.r.hang ? 'Cao nhất ' + H[k.r.hang] + ' (' + k.r.chinh.huong + ')' : 'Không hướng nào dùng được';
    }
    return x;
  }
  function hao(q) {                                            // sáu hào, trên xuống dưới; 1 = dương
    var p = String(q || ''), u, l; if (p.indexOf('Thuần ') === 0) u = l = p.slice(6); else { var s = p.split(' '); u = s[0]; l = s[1]; }
    return PDFX_TRI[u] && PDFX_TRI[l] ? PDFX_TRI[u].concat(PDFX_TRI[l]) : null;
  }
  function vaiTro(k) {
    if (!k) return ''; var t = k.thongTinDuocChon;
    return t ? (t.vaiTroChiTiet || '-') + ' (' + (t.vaiTroTongQuat || '') + ') · họ ' + (t.giaDinh || '-') : 'Chưa định họ (' + (k.trangThai || 'KXĐ') + ')' + (k.bangChungGiaDinh && k.bangChungGiaDinh.length ? ': ' + k.bangChungGiaDinh.join(' / ') : '');
  }
  function dqGio(o, best) {                                    // nhật khóa Đại Quái của một giờ, cùng cách dựng với PDF bản của Thầy
    var tn = o.dd._truNen, gr = DQ.resolveTruGio(best.hourCanChi, tn), qc = DQ.nguCanhTuLoiGiai(gr.sol6).que, k6 = gr.sol6.ketQua;
    var mp = { tuoi: tn.canChiMap['Trụ Tuổi'], ngay: o.dd.dayCanChi, thang: o.dd.thangCanChiTK, nam: o.dd.namCanChiTK, gio: best.hourCanChi }; if (tn.canChiMap['Trụ Tọa']) mp.toa = tn.canChiMap['Trụ Tọa'];
    var T = [['Giờ', 'gio', 'Trụ Giờ'], ['Ngày', 'ngay', 'Trụ Ngày'], ['Tháng', 'thang', 'Trụ Tháng'], ['Năm', 'nam', 'Trụ Năm'], ['Tuổi', 'tuoi', 'Trụ Tuổi'], ['Tọa', 'toa', 'Trụ Tọa']];
    var tru = T.filter(function (k) { return mp[k[1]]; }).map(function (k) { var q = qc[k[1]], cc = mp[k[1]]; return { ten: k[0], cc: cc, que: q, hao: hao(q), hanh: (DQ.getHanhFromCanChi(cc, q) || [])[0] || '', van: (DQ.getVanFromCanChi(cc, q) || [])[0] || '', vai: vaiTro(k6[k[2]]) }; });
    var hang = function (r) { return r ? { thien: chu(r.cells.thien).split('\n'), nhan: chu(r.cells.nhan).split('\n'), dia: mp.toa ? chu(r.cells.dia).split('\n') : [], ket: chu(r.note).split('\n') } : null; };
    return { chi: best.chi, cc: best.hourCanChi, hang: best.hang, ten: DQX_hangChu_(best),  diem6: best.pillarScore6, diemGN: best.totalScore, y: DQX_yNghia_(best), dong: DQX_ccLines_(best), tru: tru,
      nen: hang(PDFX_ttRow_('', mp, gr.sol6, 'nen')), gio: hang(PDFX_ttRow_('', mp, gr.sol6, 'gio')) };
  }
  function chiTiet(jdn) {
    var o = NGAY[jdn]; if (!o) return null;
    var e = o.e, d = e.day, q = e.pts, ky = {}, g1 = function (x) { return Math.round(x * 10) / 10; };
    ((e.stars && e.stars.bad) || []).forEach(function (x) { ky[String(x.name).split(':')[0].trim()] = x.gen ? 'gen' : 'viec'; });
    var sao = function (l) { return l.map(function (s) { var i = String(s).indexOf(':'), n = i < 0 ? String(s) : String(s).slice(0, i); return { ten: n.trim(), y: i < 0 ? '' : String(s).slice(i + 1).trim(), ky: ky[n.trim()] || '' }; }); };
    var seen = {}, dqs = o.dd ? o.hs.filter(function (z) { if (seen[z.chi]) return false; seen[z.chi] = true; return true; }) : [];
    return { jdn: jdn, thu: d.dayOfWeek, duong: d.solarStr, am: d.lunarStr, canChi: d.dayCanChi, thangCC: d.monthCanChi, tiet: d.tietKhi, thangTK: d.tietKhiMonth, ngo: d.solarNoon || '', dau: dauNgay(o),
      diem: { tong: o.cc, ts: e.score, dq: DQX_BON[o.t], bac: o.t, hang: e.rank, trong: e.rankTotal, phan: q ? [['Đổng Công', q.dc], ['Trực', q.truc], ['Tú', q.tu], ['Tam Đại', q.td], ['TC-ĐC', q.tc], ['Sao', q.sao], ['Hoàng Đạo', q.hac], ['Nạp âm', q.nap], ['Chi', q.chi], ['Trừ', -q.pen]].map(function (x) { return [x[0], g1(x[1]) || 0]; }).filter(function (x) { return x[0] !== 'Trừ' || x[1]; }) : [] },
      ts: { hd: d.hoangDaoInfo.name + ' (' + d.hoangDaoInfo.type + ')', dc: e.dc === 'N/A' ? '-/-' : e.dc, dcY: d.dongCongDetail.text || '', truc: { ten: d.trucName, muc: d.trucDetail.rating, tt: e.truc.state, nghi: d.trucDetail.nghi, ky: d.trucDetail.ky, ghi: e.truc.note || '' },
        tu: { ten: d.batuName, muc: d.batuDetail.rating, tt: e.tu.state, nghi: d.batuDetail.nghi, ky: d.batuDetail.ky, ghi: e.tu.note || '' }, tc: d.tcDcNgay.text, tamDai: d.tamDaiInfo || '', tamNuong: d.isTamNuong === 'Yes', nguyetKy: d.isDaiNguyetKy === 'Yes', ktts: d.kttsInfo === 'No' ? '' : d.kttsInfo,
        tot: sao(d.saoTotList), xau: sao(d.saoXauList), totW: e.stars.goodW, xauW: e.stars.badW, coTamDai: !!(e.ok && e.ok.td), nhan: e.nhan.map(function (x) { return { tuoi: x.birth, nap: x.nap, napTot: x.napGood, chi: x.chi, chiTot: x.chiGood, mau: String(x.color || '').trim() }; }), bao: e.warns.concat(e.ownerWarns || []) },
      gio: e.hours.all.map(function (h) { var bg = (o.boGio || []).filter(function (x) { return x.h.chi === h.chi; })[0], ch = e.hours.chosen.filter(function (x) { return x.chi === h.chi; })[0], xau = o.g4 && !h.fail.length && !h.lv && GTV_tinh_(D.viec, h).k[0] < 0; return { chi: h.chi, cc: h.canChi, luc: HR_span_(h.start, h.end), dat: !!ch, nho: ch && ch.pp ? ch.pp.join(', ') : '', lv: h.lvdt, lvTot: h.lv || !!(ch && ch.lvs), mh: h.maiHoa, mhTot: h.mai, hd: h.hdName, hdTot: h.hd, qn: h.quyNhan, loai: h.fail.concat(bg ? bg.ly : xau ? ['quẻ Lạc Việt xấu với việc này'] : []).join(', '), dau: co(o.kc, h.chi) ? '💎' : co(o.kx, h.chi) ? '🥇' : co(o.kb, h.chi) ? '🥈' : '', sao: ch ? DQX_sao_(o, ch).tong : 0 }; }),
      km: o.km ? e.hours.chosen.slice().sort(DQX_byTime_).map(function (b) { return Object.assign({ chi: b.chi, cc: b.canChi, dau: co(o.kc, b.chi) ? '💎' : co(o.kx, b.chi) ? '🥇' : co(o.kb, b.chi) ? '🥈' : '' }, kmGio(o.km[b.chi])); }) : [], kmNgay: o.km ? KMX_kyNgay_(o) : '',
      dq: dqs.slice().sort(DQX_byTime_).map(function (z) { var x = dqGio(o, z); x.chon = co(e.hours.chosen, z.chi); return x; }), dqGhi: ghiDQ(o, e.hours.chosen) };
  }

  // ───── Bản in ─────
  /** t: { chu, them, chon:[jdn] | null, ten } */
  function banIn(t) {
    if (!R) return null;
    var co1 = null; if (t.chon && t.chon.length) { co1 = {}; t.chon.forEach(function (j) { co1[j] = true; }); }
    var loc1 = function (l) { return co1 ? l.filter(function (o) { return co1[o.e.jdn]; }) : l; }, them = !!(t.them || co1);
    var r = Object.assign({}, R, { months: R.months.map(function (m) { var x = Object.assign({}, m, { s1: loc1(m.s1), sk: loc1(m.sk), s2: loc1(m.s2), s3: loc1(m.s3), main: loc1(m.main) }); x.kyCuoi = x.main.some(DQX_kyViec_) && !x.main.every(DQX_kyViec_); return x; }) });
    var n = new Date(), h = PDFX_ccHtml_({ d: D, loc: D.loc, r: r, chu: !!t.chu, extra: them, customer: { name: t.chu ? '' : (t.ten || ''), code: '' }, today: dd(n.getDate()) + '/' + dd(n.getMonth() + 1) + '/' + n.getFullYear(), sealUrl: PDF_sealUrl_(), kcSrc: PDFX_kcSrc_() });
    return { html: h.html, soNgay: h.nDays, ten: ('XEM-NGAY-CAO-CAP-' + String(RN_viecLabel_(D.viec)).replace(/^[^\wÀ-ỹ]+/, '').split(' / ')[0] + '-' + D.year + '-' + D.births.join('-')).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^A-Za-z0-9]+/g, '-').toUpperCase() + (t.chu ? '-BAN-THAY' : '') };
  }
  /** Chữ để chia sẻ: đúng câu bot nhắn cho khách. */
  function chiaSe(jdns) {
    var P = R.params, L = ['📅 XEM NGÀY CAO CẤP · TIEN.TQN', 'Việc: ' + RN_viecLabel_(D.viec).replace(/^[^\wÀ-ỹ]+/, ''), 'Tuổi: ' + chu(DQX_tuoiText_(D, R)) + (D.toa !== null ? ' · Tọa ' + DQX_fmtDeg_(D.toa) : ''), 'Nơi xem: ' + D.loc.name];
    jdns.map(function (j) { return NGAY[j]; }).filter(Boolean).forEach(function (o, i) { L.push('', chu(DQX_ccDayText_(o, i + 1, P, false))); });
    L.push('', DQX_DAU4.join('\n'));
    return L.join('\n');
  }

  // ───── Tra cứu cho ô nhập ─────
  function traNam(y) {                                         // các tháng âm của năm, kèm khoảng ngày dương
    var a = DQ.getLunarNewYearJDN(y), b = DQ.getLunarNewYearJDN(y + 1), by = {}, out = [];
    for (var j = a; j < b; j++) { var d = DQ.getDateInfo(j), k = d.lunarMonth + (d.lunarLeap ? 'n' : ''), s = dd(d.solarDay) + '/' + dd(d.solarMonth); if (!by[k]) out.push(by[k] = { key: k, thang: d.lunarMonth, nhuan: !!d.lunarLeap, tu: s }); by[k].den = s; }
    return { nam: y, cc: RN_yearCanChi_(y), thang: out };
  }
  function traTuoi(y) {
    var i = DQ.getYearCanChiInfo(y), t = DQ.getDateInfo(DQ.getLunarNewYearJDN(y));
    return { nam: y, cc: i.canChi, nap: i.lacThuNapAm, tet: dd(t.solarDay) + '/' + dd(t.solarMonth) + '/' + y };
  }
  function homNay(y, m, d) {
    var j = DQ.getJulianDayNumber(d, m, y), i = DQ.getDateInfo(j);
    return { thu: ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'][j % 7], ngay: d, thang: m, nam: y, am: i.lunarDay + '/' + i.lunarMonth + (i.lunarLeap ? ' nhuận' : ''), ngayAm: i.lunarDay, thangAm: i.lunarMonth, namAm: i.lunarYear, canChi: i.dayCanChi, tiet: typeof i.tietKhi === 'string' ? i.tietKhi : (i.tietKhi && i.tietKhi.name) || '' };
  }
  function traToa(v) { var t = DQX_toaInfo_(v); return t ? { so: v, son: t.son, cc: t.canChi, que: t.que } : null; }

  return { chay: chay, chiTiet: chiTiet, banIn: banIn, chiaSe: chiaSe, traNam: traNam, traTuoi: traTuoi, traToa: traToa, homNay: homNay, _: function () { return { D: D, R: R, NGAY: NGAY }; } };
})();
