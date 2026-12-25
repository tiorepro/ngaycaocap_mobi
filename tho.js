/* Chạy phần tính ở luồng riêng để màn hình không bị đứng. */
var V = self.location.search;
importScripts('loi/dai-quai.js' + V, 'loi/ky-mon.js' + V, 'loi/than-sat.js' + V, 'loi/cau-noi.js' + V);
self.onmessage = function (e) {
  var m = e.data, r;
  try { r = { id: m.id, kq: XN[m.f].apply(null, m.a || []) }; } catch (x) { r = { id: m.id, loi: String(x && x.message || x) }; }
  self.postMessage(r);
};
self.postMessage({ san: true });
