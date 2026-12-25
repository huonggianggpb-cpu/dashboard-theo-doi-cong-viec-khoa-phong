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
  caiDatChatLuong_(ss);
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

/* ================= QUẢN LÝ CHẤT LƯỢNG ================= */

var COT_HD = ['Ngày', 'Khoa/Phòng', 'Lượt khám', 'Phẫu thuật', 'Giường kế hoạch', 'Người bệnh nội trú', 'Cập nhật lúc'];
var COT_CS = ['Mã', 'Khoa/Phòng', 'Tên chỉ số', 'Đơn vị (%, ‰ hoặc số)', 'Mục tiêu', 'Chiều (>= hoặc <=)', 'Đang dùng (x)'];
var COT_KQ = ['Mã chỉ số', 'Tháng', 'Tử số', 'Mẫu số', 'Giá trị', 'Phân tích / Hành động', 'Cập nhật lúc'];
var COT_SC = ['Mã', 'Ngày xảy ra', 'Khoa xảy ra', 'Khoa báo cáo', 'Loại sự cố', 'Mức độ', 'Mô tả', 'Xử trí ban đầu',
  'Trạng thái', 'Nguyên nhân gốc', 'Hành động khắc phục', 'Ngày báo cáo', 'Cập nhật lúc'];

var LOAI_SC = ['Phẫu thuật, thủ thuật', 'Nhiễm khuẩn bệnh viện', 'Thuốc và dịch truyền', 'Nhận diện người bệnh',
  'Thiết bị y tế', 'Té ngã', 'Hồ sơ, tài liệu', 'Hạ tầng, cơ sở', 'Khác'];
/* Phân mức theo Thông tư 43/2018/TT-BYT */
var MUC_SC = ['NC0 - Chưa xảy ra (A)', 'NC1 - Tổn thương nhẹ (B, C, D)', 'NC2 - Tổn thương trung bình (E, F)',
  'NC3 - Tổn thương nặng (G, H, I)'];
var TT_SC = ['Mới tiếp nhận', 'Đang phân tích', 'Đã đóng'];

/* Chỉ số và mục tiêu MẪU: chỉnh trong sheet ChiSo theo kế hoạch chất lượng của bệnh viện */
var CS_MAU = [
  ['CS01', 'Khoa Phẫu thuật', 'Tỷ lệ viêm nội nhãn sau phẫu thuật', '‰', '0.5', '<='],
  ['CS02', 'Khoa Phẫu thuật', 'Tỷ lệ rách bao sau trong phẫu thuật Phaco', '%', '2', '<='],
  ['CS03', 'Khoa Phẫu thuật', 'Tuân thủ bảng kiểm an toàn phẫu thuật', '%', '100', '>='],
  ['CS04', 'Khoa Gây mê hồi sức', 'Số tai biến liên quan gây mê', 'số', '0', '<='],
  ['CS05', 'Khoa Khám bệnh', 'Tỷ lệ người bệnh chờ khám không quá 60 phút', '%', '80', '>='],
  ['CS06', 'Khoa Khúc xạ', 'Tỷ lệ đơn kính phải điều chỉnh lại', '%', '3', '<='],
  ['CS07', 'Khoa Cận lâm sàng', 'Tỷ lệ trả kết quả đúng hẹn', '%', '95', '>='],
  ['CS08', 'Khoa Dược', 'Số sai sót cấp phát thuốc', 'số', '0', '<='],
  ['CS09', 'Phòng Điều dưỡng', 'Tuân thủ nhận diện đúng người bệnh', '%', '100', '>='],
  ['CS10', 'Kiểm soát nhiễm khuẩn', 'Tuân thủ vệ sinh tay', '%', '80', '>='],
  ['CS11', 'Phòng Chăm sóc khách hàng', 'Tỷ lệ người bệnh hài lòng', '%', '90', '>=']
];

function caiDatChatLuong_(ss) {
  taoSheet_(ss, 'HoatDong', COT_HD);
  taoSheet_(ss, 'KetQuaChiSo', COT_KQ);
  taoSheet_(ss, 'SuCo', COT_SC);
  var sh = taoSheet_(ss, 'ChiSo', COT_CS);
  if (sh.getLastRow() < 2) {
    var rows = CS_MAU.map(function (r) { return r.concat(['x']); });
    sh.getRange(2, 1, rows.length, COT_CS.length).setNumberFormat('@').setValues(rows);
    sh.autoResizeColumns(1, COT_CS.length);
  }
}

function layChatLuong(token) {
  var nguoi = xacThuc_(token);
  var hoatDong = docBang_('HoatDong').map(function (r) {
    return { ngay: r[0], khoa: r[1], kham: Number(r[2]) || 0, pt: Number(r[3]) || 0,
      giuong: Number(r[4]) || 0, noiTru: Number(r[5]) || 0 };
  });
  var suCo = docSuCo_().filter(function (s) {
    return nguoi.quanTri || s.khoaBaoCao === nguoi.khoa || s.khoaXayRa === nguoi.khoa;
  }).map(function (s) {
    delete s.dong;
    if (!nguoi.quanTri && s.khoaBaoCao !== nguoi.khoa) s.khoaBaoCao = ''; // không lộ nơi báo cáo
    return s;
  });
  return {
    homNay: homNay_(), hoatDong: hoatDong, chiSo: docChiSo_(), suCo: suCo,
    ketQua: docBang_('KetQuaChiSo').map(function (r) {
      return { ma: r[0], thang: r[1], tu: r[2], mau: r[3], giaTri: Number(r[4]), ghiChu: r[5] };
    }),
    dmLoai: LOAI_SC, dmMuc: MUC_SC, dmTrangThai: TT_SC
  };
}

function luuHoatDong(token, d) {
  var nguoi = xacThuc_(token);
  var khoa = khoaDuocNhap_(nguoi, d.khoa);
  var ngay = ngay_(d.ngay);
  if (!ngay || ngay > homNay_()) throw new Error('Ngày không hợp lệ (không được ở tương lai).');
  var so = [d.kham, d.pt, d.giuong, d.noiTru].map(soNguyen_);
  return ghiCoKhoa_(token, function () {
    var sh = moSheet_('HoatDong');
    ghiDong_(sh, timDong_('HoatDong', function (r) { return r[0] === ngay && r[1] === khoa; }) || sh.getLastRow() + 1,
      [ngay, khoa].concat(so.map(String), [bayGio_()]));
  });
}

function luuKetQua(token, d) {
  var nguoi = xacThuc_(token);
  var cs = docChiSo_().filter(function (c) { return c.ma === d.ma; })[0];
  if (!cs) throw new Error('Vui lòng chọn chỉ số.');
  khoaDuocNhap_(nguoi, cs.khoa);
  var thang = String(d.thang || '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(thang) || thang > homNay_().slice(0, 7)) throw new Error('Tháng không hợp lệ.');
  var tu = soNguyen_(d.tu), mau = '', giaTri = tu;
  if (cs.donVi !== 'số') {
    mau = soNguyen_(d.mau);
    if (!mau) throw new Error('Mẫu số phải lớn hơn 0.');
    if (tu > mau) throw new Error('Tử số không được lớn hơn mẫu số.');
    giaTri = Math.round(tu / mau * (cs.donVi === '‰' ? 1000 : 100) * 100) / 100;
  }
  return ghiCoKhoa_(token, function () {
    var sh = moSheet_('KetQuaChiSo');
    ghiDong_(sh, timDong_('KetQuaChiSo', function (r) { return r[0] === cs.ma && r[1] === thang; }) || sh.getLastRow() + 1,
      [cs.ma, thang, String(tu), String(mau), String(giaTri), chuoi_(d.ghiChu, 2000), bayGio_()]);
  });
}

function baoCaoSuCo(token, d) {
  var nguoi = xacThuc_(token);
  var ngay = ngay_(d.ngay);
  if (!ngay || ngay > homNay_()) throw new Error('Ngày xảy ra không hợp lệ.');
  if (layDanhSachKhoa().indexOf(d.khoaXayRa) < 0) throw new Error('Vui lòng chọn nơi xảy ra sự cố.');
  if (LOAI_SC.indexOf(d.loai) < 0 || MUC_SC.indexOf(d.muc) < 0) throw new Error('Vui lòng chọn loại và mức độ sự cố.');
  var moTa = chuoi_(d.moTa, 3000);
  if (!moTa) throw new Error('Vui lòng mô tả sự cố.');
  return ghiCoKhoa_(token, function () {
    var sh = moSheet_('SuCo');
    var luc = bayGio_();
    ghiDong_(sh, sh.getLastRow() + 1, ['SC-' + Utilities.getUuid().slice(0, 6).toUpperCase(), ngay, d.khoaXayRa,
      nguoi.khoa, d.loai, d.muc, moTa, chuoi_(d.xuTri, 2000), TT_SC[0], '', '', luc, luc]);
  });
}

function xuLySuCo(token, d) {
  var nguoi = xacThuc_(token);
  if (!nguoi.quanTri) throw new Error('Chỉ quản trị mới được xử lý sự cố.');
  if (TT_SC.indexOf(d.trangThai) < 0 || MUC_SC.indexOf(d.muc) < 0) throw new Error('Trạng thái hoặc mức độ không hợp lệ.');
  var nguyenNhan = chuoi_(d.nguyenNhan, 2000), khacPhuc = chuoi_(d.khacPhuc, 2000);
  if (d.trangThai === 'Đã đóng' && (!nguyenNhan || !khacPhuc)) {
    throw new Error('Cần ghi nguyên nhân gốc và hành động khắc phục trước khi đóng.');
  }
  return ghiCoKhoa_(token, function () {
    var s = docSuCo_().filter(function (x) { return x.ma === d.ma; })[0];
    if (!s) throw new Error('Không tìm thấy sự cố.');
    ghiDong_(moSheet_('SuCo'), s.dong, [s.ma, s.ngay, s.khoaXayRa, s.khoaBaoCao, s.loai, d.muc, s.moTa, s.xuTri,
      d.trangThai, nguyenNhan, khacPhuc, s.ngayBaoCao, bayGio_()]);
  });
}

function docChiSo_() {
  return docBang_('ChiSo')
    .filter(function (r) { return r[0] && r[6].trim().toLowerCase() === 'x'; })
    .map(function (r) {
      return { ma: r[0], khoa: r[1].trim(), ten: r[2], donVi: r[3].trim(),
        mucTieu: Number(String(r[4]).replace(',', '.')), chieu: r[5].trim() };
    });
}

function docSuCo_() {
  return docBang_('SuCo').map(function (r, i) {
    return { dong: i + 2, ma: r[0], ngay: r[1], khoaXayRa: r[2], khoaBaoCao: r[3], loai: r[4], muc: r[5],
      moTa: r[6], xuTri: r[7], trangThai: r[8], nguyenNhan: r[9], khacPhuc: r[10], ngayBaoCao: r[11] };
  }).filter(function (s) { return s.ma; });
}

function khoaDuocNhap_(nguoi, khoa) {
  if (!nguoi.quanTri) {
    if (khoa && khoa !== nguoi.khoa) throw new Error('Bạn chỉ được nhập số liệu của khoa/phòng mình.');
    return nguoi.khoa;
  }
  if (layDanhSachKhoa().indexOf(khoa) < 0) throw new Error('Khoa/Phòng không hợp lệ.');
  return khoa;
}

function soNguyen_(x) {
  var n = Number(x || 0);
  if (!(n >= 0 && n <= 1000000 && Math.floor(n) === n)) throw new Error('Số liệu phải là số nguyên không âm.');
  return n;
}

function timDong_(ten, dk) {
  var b = docBang_(ten);
  for (var i = 0; i < b.length; i++) if (dk(b[i])) return i + 2;
  return 0;
}

function ghiCoKhoa_(token, viec) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { viec(); } finally { lock.releaseLock(); }
  return layChatLuong(token);
}
