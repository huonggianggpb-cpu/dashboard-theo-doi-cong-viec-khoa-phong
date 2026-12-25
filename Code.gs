/**
 * THEO DÕI CÔNG VIỆC KHOA/PHÒNG - BỆNH VIỆN MẮT VIỆT MỸ SÀI GÒN
 * Lần đầu: chọn hàm "caiDat" trên thanh công cụ rồi bấm Chạy.
 */

var SHEET_VIEC = 'CongViec';
var SHEET_KHOA = 'KhoaPhong';
var SHEET_LOG = 'NhatKy';
var TZ = 'Asia/Ho_Chi_Minh';

var COT_VIEC = ['ID', 'Khoa/Phòng', 'Công việc', 'Người phụ trách', 'Ngày bắt đầu', 'Hạn hoàn thành',
  'Ưu tiên', 'Tiến độ (%)', 'Tạm hoãn', 'Kết quả / Khó khăn', 'Ngày tạo', 'Cập nhật lúc', 'Đã xóa'];
var COT_KHOA = ['Khoa/Phòng', 'Mã đăng nhập', 'Quyền (QUANTRI hoặc NHANVIEN)'];
var COT_LOG = ['Thời gian', 'ID công việc', 'Khoa/Phòng thực hiện', 'Hành động', 'Tiến độ (%)', 'Nội dung'];

/* Danh sách mẫu: sửa trực tiếp trong sheet KhoaPhong sau khi cài đặt */
var DS_KHOA_MAU = [
  'Ban Giám đốc', 'Phòng Quản lý chất lượng', 'Phòng Kế hoạch Tổng hợp', 'Phòng Điều dưỡng',
  'Phòng Hành chính - Nhân sự', 'Phòng Tài chính - Kế toán', 'Phòng Công nghệ thông tin',
  'Phòng Vật tư - Trang thiết bị', 'Phòng Marketing', 'Phòng Chăm sóc khách hàng',
  'Khoa Khám bệnh', 'Khoa Khúc xạ', 'Khoa Phẫu thuật', 'Khoa Gây mê hồi sức',
  'Khoa Cận lâm sàng', 'Khoa Dược', 'Kiểm soát nhiễm khuẩn'
];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Theo dõi công việc - BV Mắt Việt Mỹ Sài Gòn')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Chạy 1 lần để tạo Google Sheet dữ liệu. Chạy lại không làm mất dữ liệu. */
function caiDat() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss;
  if (id) {
    ss = SpreadsheetApp.openById(id);
  } else {
    ss = SpreadsheetApp.create('Dữ liệu theo dõi công việc - BV Mắt Việt Mỹ Sài Gòn');
    props.setProperty('SHEET_ID', ss.getId());
  }
  taoSheet_(ss, SHEET_VIEC, COT_VIEC);
  taoSheet_(ss, SHEET_LOG, COT_LOG);
  var khoa = taoSheet_(ss, SHEET_KHOA, COT_KHOA);
  if (khoa.getLastRow() < 2) {
    var rows = DS_KHOA_MAU.map(function (ten, i) {
      return [ten, taoMa_(), i < 2 ? 'QUANTRI' : 'NHANVIEN'];
    });
    khoa.getRange(2, 1, rows.length, 3).setNumberFormat('@').setValues(rows);
    khoa.autoResizeColumns(1, 3);
  }
  var macDinh = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (macDinh && ss.getSheets().length > 1) ss.deleteSheet(macDinh);
  Logger.log('Đã cài đặt. Mở file dữ liệu để xem mã đăng nhập: ' + ss.getUrl());
}

/* ---------- Các hàm giao diện gọi ---------- */

function layDanhSachKhoa() {
  return docKhoa_().map(function (k) { return k.ten; });
}

function dangNhap(tenKhoa, ma) {
  var cache = CacheService.getScriptCache();
  var khoaDem = 'sai_' + tenKhoa;
  var soLanSai = Number(cache.get(khoaDem) || 0);
  if (soLanSai >= 10) throw new Error('Nhập sai quá nhiều lần. Vui lòng thử lại sau 10 phút.');

  var k = docKhoa_().filter(function (x) { return x.ten === tenKhoa; })[0];
  if (!k || !k.ma || k.ma !== String(ma).trim().toUpperCase()) {
    cache.put(khoaDem, String(soLanSai + 1), 600);
    throw new Error('Mã đăng nhập không đúng.');
  }
  var token = Utilities.getUuid();
  cache.put('tk_' + token, k.ten, 21600); // phiên 6 giờ
  return { token: token, khoa: k.ten, quanTri: k.quanTri };
}

function layDuLieu(token) {
  var nguoi = xacThuc_(token);
  var homNay = homNay_();
  var viec = docViec_().filter(function (v) { return !v.daXoa; });
  return {
    homNay: homNay,
    nguoiDung: nguoi,
    khoa: layDanhSachKhoa(),
    congViec: viec
  };
}

function luuCongViec(token, d) {
  var nguoi = xacThuc_(token);
  var ten = chuoi_(d.ten, 300);
  if (!ten) throw new Error('Vui lòng nhập tên công việc.');
  var khoa = nguoi.quanTri ? String(d.khoa || nguoi.khoa) : nguoi.khoa;
  if (layDanhSachKhoa().indexOf(khoa) < 0) throw new Error('Khoa/Phòng không hợp lệ.');
  var batDau = ngay_(d.batDau), han = ngay_(d.han);
  if (!han) throw new Error('Vui lòng chọn hạn hoàn thành.');
  if (batDau && batDau > han) throw new Error('Hạn hoàn thành phải sau ngày bắt đầu.');
  var tienDo = Math.max(0, Math.min(100, Math.round(Number(d.tienDo) || 0)));
  var uuTien = ['Cao', 'Trung bình', 'Thấp'].indexOf(d.uuTien) >= 0 ? d.uuTien : 'Trung bình';

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var sh = moSheet_(SHEET_VIEC);
    var luc = bayGio_();
    var dong = 0, cu = null;
    if (d.id) {
      cu = docViec_().filter(function (v) { return v.id === d.id && !v.daXoa; })[0];
      if (!cu) throw new Error('Không tìm thấy công việc.');
      if (!nguoi.quanTri && cu.khoa !== nguoi.khoa) throw new Error('Bạn chỉ được sửa việc của khoa/phòng mình.');
      if (!nguoi.quanTri) khoa = cu.khoa;
      dong = cu.dong;
    }
    var id = cu ? cu.id : Utilities.getUuid().slice(0, 8);
    var ghiChu = chuoi_(d.ghiChu, 2000);
    var row = [id, khoa, ten, chuoi_(d.phuTrach, 100), batDau, han, uuTien, String(tienDo),
      d.tamHoan ? 'x' : '', ghiChu, cu ? cu.ngayTao : luc, luc, ''];
    ghiDong_(sh, dong || sh.getLastRow() + 1, row);
    ghiLog_([luc, id, nguoi.khoa, cu ? 'Cập nhật' : 'Tạo mới', String(tienDo), ghiChu]);
  } finally {
    lock.releaseLock();
  }
  return layDuLieu(token);
}

function xoaCongViec(token, id) {
  var nguoi = xacThuc_(token);
  if (!nguoi.quanTri) throw new Error('Chỉ quản trị mới được xóa.');
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var v = docViec_().filter(function (x) { return x.id === id; })[0];
    if (!v) throw new Error('Không tìm thấy công việc.');
    var sh = moSheet_(SHEET_VIEC);
    sh.getRange(v.dong, COT_VIEC.length).setValue('x'); // xóa mềm, vẫn khôi phục được
    ghiLog_([bayGio_(), id, nguoi.khoa, 'Xóa', String(v.tienDo), '']);
  } finally {
    lock.releaseLock();
  }
  return layDuLieu(token);
}

function layLichSu(token, id) {
  xacThuc_(token);
  return docBang_(SHEET_LOG)
    .filter(function (r) { return r[1] === id; })
    .map(function (r) { return { luc: r[0], khoa: r[2], hanhDong: r[3], tienDo: r[4], noiDung: r[5] }; })
    .reverse();
}

/* ---------- Hàm nội bộ (tên kết thúc bằng _ nên trình duyệt không gọi được) ---------- */

function xacThuc_(token) {
  var ten = CacheService.getScriptCache().get('tk_' + token);
  var k = ten && docKhoa_().filter(function (x) { return x.ten === ten; })[0];
  if (!k) throw new Error('HET_PHIEN');
  return { khoa: k.ten, quanTri: k.quanTri };
}

function moSheet_(ten) {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Chưa cài đặt: hãy chạy hàm caiDat trong Apps Script.');
  return SpreadsheetApp.openById(id).getSheetByName(ten);
}

function taoSheet_(ss, ten, cot) {
  var sh = ss.getSheetByName(ten) || ss.insertSheet(ten);
  sh.getRange(1, 1, 1, cot.length).setValues([cot])
    .setFontWeight('bold').setBackground('#0b4f8a').setFontColor('#ffffff');
  sh.setFrozenRows(1);
  sh.getRange(1, 1, sh.getMaxRows(), cot.length).setNumberFormat('@');
  return sh;
}

function docBang_(ten) {
  var sh = moSheet_(ten);
  if (sh.getLastRow() < 2) return [];
  return sh.getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn()).getDisplayValues();
}

function docKhoa_() {
  return docBang_(SHEET_KHOA)
    .filter(function (r) { return r[0].trim(); })
    .map(function (r) {
      return { ten: r[0].trim(), ma: r[1].trim().toUpperCase(), quanTri: r[2].trim().toUpperCase() === 'QUANTRI' };
    });
}

function docViec_() {
  return docBang_(SHEET_VIEC).map(function (r, i) {
    return {
      dong: i + 2, id: r[0], khoa: r[1], ten: r[2], phuTrach: r[3], batDau: r[4], han: r[5],
      uuTien: r[6], tienDo: Number(r[7]) || 0, tamHoan: r[8] === 'x', ghiChu: r[9],
      ngayTao: r[10], capNhat: r[11], daXoa: r[12] === 'x'
    };
  }).filter(function (v) { return v.id; });
}

function ghiDong_(sh, dong, row) {
  sh.getRange(dong, 1, 1, row.length).setNumberFormat('@').setValues([row.map(anToan_)]);
}

function ghiLog_(row) {
  var sh = moSheet_(SHEET_LOG);
  ghiDong_(sh, sh.getLastRow() + 1, row);
}

/* Chặn nội dung người dùng bị Sheet hiểu thành công thức */
function anToan_(x) {
  return /^[=+\-@]/.test(x) ? "'" + x : x;
}

function chuoi_(x, max) {
  return String(x || '').trim().slice(0, max);
}

function ngay_(x) {
  return /^\d{4}-\d{2}-\d{2}$/.test(x || '') ? x : '';
}

function taoMa_() {
  return Utilities.getUuid().replace(/-/g, '').slice(0, 8).toUpperCase();
}

function homNay_() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd');
}

function bayGio_() {
  return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm');
}
