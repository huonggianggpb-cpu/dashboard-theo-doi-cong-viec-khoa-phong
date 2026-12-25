/**
 * THEO DÕI HOẠT ĐỘNG CHUYÊN MÔN - BỆNH VIỆN MẮT VIỆT MỸ SÀI GÒN
 * Lần đầu: chọn hàm "caiDat" rồi bấm Chạy.
 */
var TZ = 'Asia/Ho_Chi_Minh';

var DS_KHOA = ['Ban Giám đốc', 'Phòng Quản lý chất lượng', 'Phòng Kế hoạch Tổng hợp', 'Phòng Điều dưỡng',
  'Khoa Khám bệnh', 'Khoa Khúc xạ', 'Khoa Phẫu thuật', 'Khoa Gây mê hồi sức', 'Khoa Cận lâm sàng',
  'Khoa Xét nghiệm', 'Khoa Dược', 'Kiểm soát nhiễm khuẩn', 'Phòng Công nghệ thông tin', 'Phòng Chăm sóc khách hàng'];

/* Danh mục MẪU [nhóm, phân nhóm, tên, khoa nhập]: sửa/thêm trong sheet DanhMuc */
function danhMucMau_() {
  var ds = [];
  function them(nhom, phanNhom, khoa, ten) { ten.forEach(function (t) { ds.push([nhom, phanNhom, t, khoa]); }); }
  them('Khám bệnh', 'Khám', 'Khoa Khám bệnh', ['Khám mắt tổng quát', 'Khám chuyên khoa', 'Tái khám sau phẫu thuật']);
  them('Khám bệnh', 'Khám', 'Khoa Khúc xạ', ['Khám khúc xạ']);
  them('Phẫu thuật', 'Khúc xạ', 'Khoa Phẫu thuật', ['LASIK', 'Femto LASIK', 'SMILE', 'SMILE Pro', 'PRK', 'Phakic ICL']);
  them('Phẫu thuật', 'Phaco', 'Khoa Phẫu thuật', ['Phaco kính đơn tiêu', 'Phaco kính đa tiêu / EDOF', 'Femtosecond Phaco']);
  them('Phẫu thuật', 'Đáy mắt', 'Khoa Phẫu thuật', ['Cắt dịch kính', 'Tiêm nội nhãn', 'Laser võng mạc']);
  them('Phẫu thuật', 'Khác', 'Khoa Phẫu thuật', ['Glôcôm', 'Mộng thịt', 'Sụp mi / tạo hình', 'Lé', 'Cross-linking']);
  them('Cận lâm sàng', 'Cận lâm sàng', 'Khoa Cận lâm sàng', ['OCT', 'Chụp đáy mắt', 'Siêu âm A/B', 'Đo công suất thủy tinh thể nhân tạo',
    'Bản đồ giác mạc', 'Đếm tế bào nội mô', 'Đo thị trường', 'Điện tim']);
  them('Xét nghiệm', 'Xét nghiệm', 'Khoa Xét nghiệm', ['Công thức máu', 'Đường huyết', 'Đông máu', 'HBsAg', 'Anti-HCV', 'HIV', 'Nước tiểu']);
  them('Đơn thuốc', 'Đơn thuốc', 'Khoa Dược', ['Đơn thuốc ngoại trú', 'Đơn thuốc sau phẫu thuật']);
  them('Thời gian chờ', 'Thời gian chờ', 'Phòng Quản lý chất lượng', ['Chờ khám lâm sàng', 'Khám có cận lâm sàng', 'Khám khúc xạ trước phẫu thuật']);
  return ds.map(function (r, i) { return ['DM' + ('00' + (i + 1)).slice(-3)].concat(r, ['x']); });
}

/* Các phân hệ quản lý chất lượng. k: tên trường; qt: chỉ quản trị được sửa */
var PH = {
  suco: { sheet: 'SuCo', ten: 'Sự cố y khoa', fields: [
    { k: 'ngay', ten: 'Ngày xảy ra', kieu: 'date', bb: true },
    { k: 'khoa', ten: 'Nơi xảy ra', kieu: 'khoa', bb: true },
    { k: 'loai', ten: 'Loại sự cố', chon: ['Phẫu thuật, thủ thuật', 'Nhiễm khuẩn', 'Thuốc', 'Nhận diện người bệnh', 'Thiết bị y tế', 'Té ngã', 'Khác'], bb: true },
    { k: 'muc', ten: 'Mức độ (TT 43/2018)', chon: ['NC0 - Chưa xảy ra', 'NC1 - Tổn thương nhẹ', 'NC2 - Tổn thương trung bình', 'NC3 - Tổn thương nặng'], bb: true },
    { k: 'moTa', ten: 'Mô tả (không ghi tên, số hồ sơ người bệnh)', kieu: 'area', bb: true },
    { k: 'trangThai', ten: 'Trạng thái', chon: ['Mới tiếp nhận', 'Đang phân tích', 'Đã đóng'], qt: true },
    { k: 'khacPhuc', ten: 'Nguyên nhân gốc và hành động khắc phục', kieu: 'area', qt: true }] },
  quytrinh: { sheet: 'QuyTrinh', ten: 'Quy trình', fields: [
    { k: 'ten', ten: 'Tên quy trình', bb: true },
    { k: 'khoa', ten: 'Khoa/Phòng soạn', kieu: 'khoa', bb: true },
    { k: 'trangThai', ten: 'Trạng thái', chon: ['Chưa soạn', 'Đang soạn', 'Chờ thẩm định', 'Đã ban hành', 'Cần rà soát'], bb: true },
    { k: 'han', ten: 'Hạn hoàn thành', kieu: 'date' },
    { k: 'ghiChu', ten: 'Số hiệu / Ghi chú', kieu: 'area' }] },
  tieuchi: { sheet: 'TieuChi', ten: 'Tiêu chí chất lượng', fields: [
    { k: 'ma', ten: 'Mã tiêu chí', bb: true },
    { k: 'ten', ten: 'Tên tiêu chí' },
    { k: 'khoa', ten: 'Khoa/Phòng phụ trách', kieu: 'khoa', bb: true },
    { k: 'mucNay', ten: 'Mức hiện tại', chon: ['1', '2', '3', '4', '5'] },
    { k: 'mucTieu', ten: 'Mức mục tiêu', chon: ['1', '2', '3', '4', '5'] },
    { k: 'ghiChu', ten: 'Việc đang làm / Minh chứng còn thiếu', kieu: 'area' }] },
  detai: { sheet: 'DeTai', ten: 'Cải tiến & NCKH', fields: [
    { k: 'loai', ten: 'Loại', chon: ['Đề án cải tiến', 'Nghiên cứu khoa học'], bb: true },
    { k: 'ten', ten: 'Tên đề án / đề tài', bb: true },
    { k: 'chuNhiem', ten: 'Chủ nhiệm' },
    { k: 'khoa', ten: 'Khoa/Phòng', kieu: 'khoa', bb: true },
    { k: 'trangThai', ten: 'Giai đoạn', chon: ['Đăng ký', 'Đề cương', 'Đang triển khai', 'Chờ nghiệm thu', 'Hoàn thành'], bb: true },
    { k: 'tienDo', ten: 'Tiến độ (%)', kieu: 'number' },
    { k: 'han', ten: 'Hạn kết thúc', kieu: 'date' },
    { k: 'ghiChu', ten: 'Kết quả / Khó khăn', kieu: 'area' }] }
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Hoạt động chuyên môn - BV Mắt Việt Mỹ Sài Gòn')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function caiDat() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('Dữ liệu hoạt động chuyên môn - BV Mắt Việt Mỹ Sài Gòn');
  props.setProperty('SHEET_ID', ss.getId());

  var khoa = taoSheet_(ss, 'KhoaPhong', ['Khoa/Phòng', 'Mã đăng nhập', 'Quyền (QUANTRI hoặc NHANVIEN)']);
  if (khoa.getLastRow() < 2) {
    ghiNhieu_(khoa, DS_KHOA.map(function (t, i) {
      return [t, Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase(), i < 2 ? 'QUANTRI' : 'NHANVIEN'];
    }));
  }
  var dm = taoSheet_(ss, 'DanhMuc', ['Mã', 'Nhóm', 'Phân nhóm', 'Tên', 'Khoa nhập', 'Đang dùng (x)']);
  if (dm.getLastRow() < 2) ghiNhieu_(dm, danhMucMau_());
  taoSheet_(ss, 'SoLieu', ['Ngày', 'Mã danh mục', 'Số lượng', 'Thời gian chờ TB (phút)']);

  Object.keys(PH).forEach(function (p) {
    var sh = taoSheet_(ss, PH[p].sheet, ['ID'].concat(PH[p].fields.map(function (f) { return f.ten; }), ['Khoa tạo', 'Cập nhật lúc']));
    /* 83 mã của Bộ tiêu chí chất lượng bệnh viện; dán tên vào cột "Tên tiêu chí" */
    if (p === 'tieuchi' && sh.getLastRow() < 2) {
      var cau = { A1: 6, A2: 5, A3: 2, A4: 6, B1: 3, B2: 3, B3: 4, B4: 4, C1: 2, C2: 2, C3: 2, C4: 6, C5: 5, C6: 3, C7: 5,
        C8: 2, C9: 6, C10: 2, D1: 3, D2: 5, D3: 3, E1: 3, E2: 1 };
      var rows = [];
      Object.keys(cau).forEach(function (nhom) {
        for (var i = 1; i <= cau[nhom]; i++) {
          var ma = nhom + '.' + i;
          rows.push([ma, ma, '', 'Phòng Quản lý chất lượng', '', '', '', '', '']);
        }
      });
      ghiNhieu_(sh, rows);
    }
  });
  var macDinh = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (macDinh && ss.getSheets().length > 1) ss.deleteSheet(macDinh);
  Logger.log('Đã cài đặt. File dữ liệu: ' + ss.getUrl());
}

/* ---------- Giao diện gọi ---------- */

function layDanhSachKhoa() {
  return docKhoa_().map(function (k) { return k.ten; });
}

function dangNhap(tenKhoa, ma) {
  var cache = CacheService.getScriptCache();
  var dem = Number(cache.get('sai_' + tenKhoa) || 0);
  if (dem >= 10) throw new Error('Nhập sai quá nhiều lần. Thử lại sau 10 phút.');
  var k = docKhoa_().filter(function (x) { return x.ten === tenKhoa; })[0];
  if (!k || !k.ma || k.ma !== String(ma).trim().toUpperCase()) {
    cache.put('sai_' + tenKhoa, String(dem + 1), 600);
    throw new Error('Mã đăng nhập không đúng.');
  }
  var token = Utilities.getUuid();
  cache.put('tk_' + token, k.ten, 21600);
  return token;
}

function layDuLieu(token, thang) {
  var nguoi = xacThuc_(token);
  var nay = homNay_();
  thang = /^\d{4}-(0[1-9]|1[0-2])$/.test(thang || '') ? thang : nay.slice(0, 7);
  var truoc = lui_(thang, 1), dau = lui_(thang, 11);
  var danhMuc = docDanhMuc_();
  var nhomCua = {};
  danhMuc.forEach(function (d) { nhomCua[d.ma] = d.nhom; });

  var soLieu = [], xuHuong = {};
  docBang_('SoLieu').forEach(function (r) {
    var t = r[0].slice(0, 7), sl = Number(r[2]) || 0, nhom = nhomCua[r[1]];
    if (t === thang || t === truoc) soLieu.push({ ngay: r[0], ma: r[1], sl: sl, phut: Number(r[3]) || 0 });
    if (nhom && nhom !== 'Thời gian chờ' && t >= dau && t <= thang) {
      xuHuong[nhom] = xuHuong[nhom] || {};
      xuHuong[nhom][t] = (xuHuong[nhom][t] || 0) + sl;
    }
  });

  var phanHe = {};
  Object.keys(PH).forEach(function (p) {
    var ds = docPhanHe_(p);
    if (p === 'suco' && !nguoi.quanTri) {
      ds = ds.filter(function (x) { return x.khoa === nguoi.khoa || x.khoaTao === nguoi.khoa; });
      ds.forEach(function (x) { if (x.khoaTao !== nguoi.khoa) x.khoaTao = ''; });
    }
    ds.forEach(function (x) { delete x.dong; });
    phanHe[p] = { ten: PH[p].ten, fields: PH[p].fields, ds: ds };
  });

  return { homNay: nay, thang: thang, thangTruoc: truoc, nguoi: nguoi, khoa: layDanhSachKhoa(),
    danhMuc: danhMuc, soLieu: soLieu, xuHuong: xuHuong, phanHe: phanHe };
}

/** rows: [{ma, sl, phut}] - ghi đè theo (ngày, mã) */
function luuSoLieu(token, ngay, rows, thang) {
  var nguoi = xacThuc_(token);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ngay) || ngay > homNay_()) throw new Error('Ngày không hợp lệ (không được ở tương lai).');
  var duoc = {};
  docDanhMuc_().forEach(function (d) { if (nguoi.quanTri || d.khoa === nguoi.khoa) duoc[d.ma] = d; });
  var sach = rows.map(function (r) {
    var d = duoc[r.ma], sl = Number(r.sl), phut = Number(r.phut || 0);
    if (!d) throw new Error('Bạn không được nhập mục này.');
    if (!(sl >= 0 && sl <= 100000 && Math.floor(sl) === sl) || !(phut >= 0 && phut <= 1440)) throw new Error('Số liệu không hợp lệ: ' + d.ten);
    if (d.nhom === 'Thời gian chờ' && sl > 0 && !phut) throw new Error('Nhập số phút chờ trung bình: ' + d.ten);
    return [ngay, r.ma, String(sl), phut ? String(phut) : ''];
  });
  khoaGhi_(function () {
    var sh = moSheet_('SoLieu'), cu = {};
    docBang_('SoLieu').forEach(function (r, i) { if (r[0] === ngay) cu[r[1]] = i + 2; });
    var moi = [];
    sach.forEach(function (row) { if (cu[row[1]]) ghiNhieu_(sh, [row], cu[row[1]]); else moi.push(row); });
    if (moi.length) ghiNhieu_(sh, moi);
  });
  return layDuLieu(token, thang);
}

function luuHoSo(token, p, d, thang) {
  var nguoi = xacThuc_(token);
  if (!PH.hasOwnProperty(p)) throw new Error('Phân hệ không hợp lệ.');
  khoaGhi_(function () {
    var cu = d.id ? docPhanHe_(p).filter(function (x) { return x.id === d.id; })[0] : null;
    if (d.id && !cu) throw new Error('Không tìm thấy hồ sơ.');
    if (cu && !nguoi.quanTri && (p === 'suco' || cu.khoa !== nguoi.khoa)) throw new Error('Bạn không được sửa hồ sơ này.');
    var row = PH[p].fields.map(function (f) {
      var v = String(d[f.k] == null ? '' : d[f.k]).trim().slice(0, 3000);
      if (!nguoi.quanTri) {
        if (f.qt) v = cu ? cu[f.k] : (f.k === 'trangThai' ? f.chon[0] : '');
        /* khoa chỉ lập hồ sơ cho mình, trừ sự cố (có thể xảy ra ở nơi khác) */
        else if (f.kieu === 'khoa' && p !== 'suco') v = nguoi.khoa;
      } else if (f.qt && !v && f.chon) v = f.chon[0];
      if (f.bb && !v) throw new Error('Vui lòng nhập: ' + f.ten);
      if (v && f.chon && f.chon.indexOf(v) < 0) throw new Error('Giá trị không hợp lệ: ' + f.ten);
      if (v && f.kieu === 'khoa' && layDanhSachKhoa().indexOf(v) < 0) throw new Error('Khoa/Phòng không hợp lệ.');
      if (v && f.kieu === 'date' && !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw new Error('Ngày không hợp lệ: ' + f.ten);
      if (v && f.kieu === 'number' && !(Number(v) >= 0 && Number(v) <= 100)) throw new Error(f.ten + ' phải từ 0 đến 100.');
      return v;
    });
    var sh = moSheet_(PH[p].sheet);
    var id = cu ? cu.id : Utilities.getUuid().slice(0, 8).toUpperCase();
    ghiNhieu_(sh, [[id].concat(row, [cu ? cu.khoaTao : nguoi.khoa, Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm')])],
      cu ? cu.dong : 0);
  });
  return layDuLieu(token, thang);
}

/* ---------- Nội bộ ---------- */

function xacThuc_(token) {
  var ten = CacheService.getScriptCache().get('tk_' + token);
  var k = ten && docKhoa_().filter(function (x) { return x.ten === ten; })[0];
  if (!k) throw new Error('HET_PHIEN');
  return { khoa: k.ten, quanTri: k.quanTri };
}

function moSheet_(ten) {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Chưa cài đặt: hãy chạy hàm caiDat.');
  return SpreadsheetApp.openById(id).getSheetByName(ten);
}

function taoSheet_(ss, ten, cot) {
  var sh = ss.getSheetByName(ten) || ss.insertSheet(ten);
  sh.getRange(1, 1, 1, cot.length).setValues([cot]).setFontWeight('bold').setBackground('#0b4f8a').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  sh.getRange(1, 1, sh.getMaxRows(), cot.length).setNumberFormat('@');
  return sh;
}

function docBang_(ten) {
  var sh = moSheet_(ten);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
}

/* Thêm tiền tố ' để nội dung người dùng không bị hiểu thành công thức */
function ghiNhieu_(sh, rows, dong) {
  sh.getRange(dong || sh.getLastRow() + 1, 1, rows.length, rows[0].length).setNumberFormat('@')
    .setValues(rows.map(function (r) {
      return r.map(function (x) { return /^[=+\-@]/.test(x) ? "'" + x : x; });
    }));
}

function khoaGhi_(viec) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { viec(); } finally { lock.releaseLock(); }
}

function docKhoa_() {
  return docBang_('KhoaPhong').filter(function (r) { return r[0].trim(); }).map(function (r) {
    return { ten: r[0].trim(), ma: r[1].trim().toUpperCase(), quanTri: r[2].trim().toUpperCase() === 'QUANTRI' };
  });
}

function docDanhMuc_() {
  return docBang_('DanhMuc').filter(function (r) { return r[0] && r[5].trim().toLowerCase() === 'x'; }).map(function (r) {
    return { ma: r[0], nhom: r[1].trim(), phanNhom: r[2].trim(), ten: r[3], khoa: r[4].trim() };
  });
}

function docPhanHe_(p) {
  var f = PH[p].fields;
  return docBang_(PH[p].sheet).map(function (r, i) {
    var o = { dong: i + 2, id: r[0], khoaTao: r[f.length + 1] || '', capNhat: r[f.length + 2] || '' };
    f.forEach(function (x, j) { o[x.k] = r[j + 1] || ''; });
    return o;
  }).filter(function (o) { return o.id; });
}

function homNay_() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
}

function lui_(thang, n) {
  var d = new Date(thang + '-01T00:00:00Z');
  d.setUTCMonth(d.getUTCMonth() - n);
  return d.toISOString().slice(0, 7);
}
