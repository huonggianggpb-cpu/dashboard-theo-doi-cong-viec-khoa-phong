/**
 * BÁO CÁO SỰ CỐ Y KHOA (theo Thông tư 43/2018/TT-BYT)
 * Bệnh viện Mắt Việt Mỹ Sài Gòn
 * Lần đầu: chọn hàm "caiDat" rồi bấm Chạy.
 */
var TZ = 'Asia/Ho_Chi_Minh';

var DS_KHOA = ['Ban Giám đốc', 'Phòng Quản lý chất lượng', 'Phòng Kế hoạch Tổng hợp', 'Phòng Điều dưỡng',
  'Khoa Khám bệnh - Cấp cứu', 'Khoa Mắt Tổng hợp', 'Khoa Xét nghiệm', 'Khoa Dược', 'Tổ Kiểm soát nhiễm khuẩn',
  'Phòng Hành chính quản trị', 'Phòng Kinh doanh và Dịch vụ khách hàng', 'Phòng Nhân sự'];

var CO_KHONG = ['Có', 'Không', 'Không ghi nhận'];

var DM = {
  doiTuong: ['Người bệnh', 'Người nhà/khách đến thăm', 'Nhân viên y tế', 'Trang thiết bị/cơ sở hạ tầng'],
  phanLoaiDau: ['Chưa xảy ra (NC0)', 'Đã xảy ra (NC1, NC2, NC3)'],
  anhHuong: ['Nhẹ', 'Trung bình', 'Nặng'],
  chucDanh: ['Bác sĩ', 'Điều dưỡng', 'Người bệnh', 'Người nhà/khách đến thăm', 'Khác'],
  trangThai: ['Chờ khoa phân tích', 'Chờ QLCL kiểm tra', 'Trả khoa phân tích', 'Tạm đóng', 'Đã đóng'],
  loaiSC: ['Sự cố y khoa', 'Sự cố ngoài y khoa'],
  khoaXuTri: ['Đã xử trí xong', 'Chưa xử trí xong'],
  nhomNgoai: {
    'Cơ sở hạ tầng, điện, nước, thang máy': ['Hư hỏng', 'Gián đoạn cung cấp', 'Khác'],
    'Cháy nổ': ['Cháy', 'Nổ', 'Khác'],
    'An ninh trật tự, trộm cắp': ['Mất an ninh trật tự', 'Trộm cắp, mất tài sản', 'Khác'],
    'Tai nạn lao động': ['Vật sắc nhọn', 'Té ngã', 'Khác'],
    'Công nghệ thông tin': ['Lỗi phần mềm', 'Lỗi phần cứng, mạng', 'Mất, lộ dữ liệu', 'Khác'],
    'Cung ứng dịch vụ hành chính': ['Chậm trễ', 'Thái độ phục vụ', 'Khác'],
    'Ngoài y khoa khác': ['Khác']
  },
  mucDo: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
  coKhong: CO_KHONG,
  tonHaiToChuc: ['Tổn hại tài sản', 'Tăng nguồn lực phục vụ người bệnh', 'Quan tâm của truyền thông',
    'Khiếu nại của người bệnh', 'Tổn hại danh tiếng', 'Can thiệp của pháp luật', 'Khác'],
  nhomSuCo: {
    'Thực hiện quy trình kỹ thuật, thủ thuật chuyên môn': ['Không thực hiện khi có chỉ định', 'Sai người bệnh', 'Sai thủ thuật/quy trình/phương pháp', 'Sai vị trí phẫu thuật/thủ thuật', 'Bỏ sót dụng cụ, vật tư', 'Khác'],
    'Nhiễm khuẩn bệnh viện': ['Nhiễm khuẩn huyết', 'Viêm phổi', 'Nhiễm khuẩn vết mổ', 'Viêm mủ nội nhãn', 'Khác'],
    'Thuốc và dịch truyền': ['Cấp phát sai', 'Bỏ sót thuốc/liều', 'Thiếu thuốc', 'Sai thuốc', 'Sai liều, hàm lượng', 'Sai người bệnh', 'Sai thời gian', 'Sai đường dùng', 'Sai y lệnh', 'Khác'],
    'Thiết bị y tế': ['Thiếu thông tin hướng dẫn sử dụng', 'Lỗi thiết bị', 'Thiết bị thiếu hoặc không phù hợp', 'Khác'],
    'Hành vi': ['Khuynh hướng tự gây hại, tự tử', 'Có hành động tự tử', 'Trốn viện', 'Quấy rối tình dục bởi nhân viên', 'Quấy rối tình dục bởi người bệnh/khách', 'Xâm hại cơ thể', 'Khác'],
    'Tai nạn đối với người bệnh': ['Té ngã', 'Khác (bỏng, va chạm…)'],
    'Hạ tầng cơ sở': ['Hư hỏng, bị lỗi', 'Thiếu hoặc không phù hợp', 'Khác'],
    'Quản lý nguồn lực, tổ chức': ['Dịch vụ khám chữa bệnh chưa phù hợp, đầy đủ', 'Nguồn lực chưa phù hợp, đầy đủ', 'Chính sách, quy trình chưa phù hợp, đầy đủ', 'Khác'],
    'Hồ sơ, tài liệu, thủ tục hành chính': ['Tài liệu mất hoặc thiếu', 'Cung cấp hồ sơ chậm', 'Tài liệu không rõ ràng, không hoàn chỉnh', 'Nhầm hồ sơ, tài liệu', 'Thời gian chờ đợi kéo dài', 'Thủ tục phức tạp', 'Khác'],
    'Khác': ['Không thuộc các nhóm trên']
  },
  nguyenNhan: {
    'Nhân viên': ['Nhận thức', 'Thực hành', 'Thái độ, hành vi, cảm xúc', 'Giao tiếp', 'Tâm sinh lý, thể chất, bệnh lý', 'Yếu tố xã hội', 'Khác'],
    'Người bệnh': ['Nhận thức', 'Thực hành', 'Thái độ, hành vi, cảm xúc', 'Giao tiếp', 'Tâm sinh lý, thể chất, bệnh lý', 'Yếu tố xã hội', 'Khác'],
    'Môi trường làm việc': ['Cơ sở vật chất, trang thiết bị', 'Khoảng cách đến nơi làm việc', 'Đánh giá an toàn, nguy cơ môi trường', 'Nội quy, đặc tính kỹ thuật', 'Khác'],
    'Tổ chức/dịch vụ': ['Chính sách, quy trình, hướng dẫn', 'Tuân thủ quy trình chuẩn', 'Văn hóa tổ chức', 'Làm việc nhóm', 'Khác'],
    'Yếu tố bên ngoài': ['Môi trường tự nhiên', 'Sản phẩm, công nghệ, hạ tầng', 'Quy trình, hệ thống dịch vụ', 'Khác'],
    'Khác': ['Không thuộc các nhóm trên']
  }
};

/* [khóa, tiêu đề cột trong sheet SuCo] */
var COT = [['ma', 'Mã sự cố'], ['khoaTraCuu', 'Mã tra cứu'], ['ngayBaoCao', 'Ngày báo cáo'], ['hinhThuc', 'Hình thức'],
  ['donVi', 'Đơn vị báo cáo'], ['bnTen', 'Họ tên NB'], ['bnMa', 'Số bệnh án/Mã NB'], ['bnNgaySinh', 'Ngày sinh NB'], ['bnGioi', 'Giới tính'],
  ['doiTuong', 'Đối tượng xảy ra'], ['khoa', 'Nơi xảy ra'], ['viTri', 'Vị trí cụ thể'], ['ngay', 'Ngày xảy ra'], ['gio', 'Giờ'],
  ['moTa', 'Mô tả'], ['deXuat', 'Đề xuất giải pháp'], ['xuTri', 'Xử lý ban đầu'], ['tbBacSi', 'Báo bác sĩ'], ['ghiHSBA', 'Ghi HSBA'],
  ['tbNguoiNha', 'Báo người nhà'], ['tbNguoiBenh', 'Báo người bệnh'], ['phanLoaiDau', 'Phân loại ban đầu'], ['anhHuong', 'Đánh giá ban đầu'],
  ['nghiemTrong', 'Sự cố nghiêm trọng (PL02)'], ['ncTen', 'Người báo cáo'], ['ncPhone', 'Điện thoại'], ['ncEmail', 'Email'], ['ncChucDanh', 'Chức danh'],
  ['chungKien', 'Người chứng kiến'],
  ['trangThai', 'Trạng thái'], ['mucDo', 'Mức độ (A-I)'], ['nhom', 'Nhóm sự cố'], ['chiTiet', 'Chi tiết nhóm'], ['moTaQLCL', 'Mô tả chi tiết (QLCL)'],
  ['dieuTri', 'Điều trị/y lệnh'], ['nguyenNhan', 'Nhóm nguyên nhân'], ['khacPhuc', 'Hành động khắc phục'], ['khuyenCao', 'Khuyến cáo phòng ngừa'],
  ['dgNguyenNhan', 'Đánh giá của trưởng nhóm'], ['dgThaoLuan', 'Đã thảo luận với người báo cáo'], ['dgKhuyenCao', 'Phù hợp khuyến cáo'],
  ['tonHai', 'Tổn hại tổ chức'], ['phanHoi', 'Phản hồi cho người báo cáo'], ['ngayDong', 'Ngày đóng'], ['dg3Thang', 'Đánh giá sau 3 tháng'],
  ['giaoKhoa', 'Giao khoa phân tích (x)'], ['nnCuThe', 'Nguyên nhân cụ thể (xương cá)'],
  ['loaiSC', 'Y khoa / ngoài y khoa'], ['khoaXuTri', 'Khoa xử trí'], ['khoaGhiChu', 'Phân tích ban đầu của khoa'],
  ['yeuCau', 'Ý kiến QLCL / Lý do tạm đóng'], ['ngayKhoaGui', 'Ngày khoa gửi']];

var BAO_CAO = ['loaiSC', 'donVi', 'bnTen', 'bnMa', 'bnNgaySinh', 'bnGioi', 'doiTuong', 'khoa', 'viTri', 'ngay', 'gio', 'moTa', 'deXuat', 'xuTri',
  'tbBacSi', 'ghiHSBA', 'tbNguoiNha', 'tbNguoiBenh', 'phanLoaiDau', 'anhHuong', 'nghiemTrong', 'ncTen', 'ncPhone', 'ncEmail', 'ncChucDanh', 'chungKien'];
var XU_LY = ['trangThai', 'mucDo', 'nghiemTrong', 'nhom', 'chiTiet', 'moTaQLCL', 'dieuTri', 'nguyenNhan', 'khacPhuc', 'khuyenCao',
  'dgNguyenNhan', 'dgThaoLuan', 'dgKhuyenCao', 'tonHai', 'phanHoi', 'dg3Thang', 'nnCuThe', 'loaiSC', 'yeuCau'];
/* Phần khoa được giao phân tích được phép ghi */
var KHOA_GHI = ['nguyenNhan', 'nnCuThe', 'khacPhuc', 'khuyenCao', 'khoaXuTri', 'khoaGhiChu'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Báo cáo sự cố - BV Mắt Việt Mỹ Sài Gòn')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function caiDat() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('Dữ liệu sự cố y khoa - BV Mắt Việt Mỹ Sài Gòn');
  props.setProperty('SHEET_ID', ss.getId());
  var khoa = taoSheet_(ss, 'KhoaPhong', ['Khoa/Phòng', 'Mã đăng nhập', 'Quyền (QUANTRI hoặc NHANVIEN)']);
  if (khoa.getLastRow() < 2) {
    ghi_(khoa, DS_KHOA.map(function (t, i) { return [t, ngauNhien_(8), i < 2 ? 'QUANTRI' : 'NHANVIEN']; }));
  }
  taoSheet_(ss, 'SuCo', COT.map(function (c) { return c[1]; }));
  /* Dán danh mục PL02 của bệnh viện vào cột A, mỗi dòng một mục */
  taoSheet_(ss, 'SuCoNghiemTrong', ['Danh mục sự cố y khoa nghiêm trọng (PL02)']);
  var macDinh = ss.getSheetByName('Sheet1') || ss.getSheetByName('Trang tính1');
  if (macDinh && ss.getSheets().length > 1) ss.deleteSheet(macDinh);
  Logger.log('Đã cài đặt. File dữ liệu: ' + ss.getUrl());
}

/* ---------- Ai có link cũng dùng được: báo cáo và tra cứu ---------- */

function cauHinh() {
  return { dm: DM, khoa: docKhoa_().map(function (k) { return k.ten; }),
    nghiemTrong: docBang_('SuCoNghiemTrong').map(function (r) { return r[0].trim(); }).filter(String), homNay: homNay_() };
}

function guiBaoCao(d) {
  var ch = cauHinh();
  var o = {};
  BAO_CAO.forEach(function (k) { o[k] = chuoi_(d[k]); });
  o.moTa = chuoi_(d.moTa, 4000);
  if (ch.khoa.indexOf(o.khoa) < 0) throw new Error('Vui lòng chọn khoa/phòng nơi xảy ra sự cố.');
  if (o.donVi && ch.khoa.indexOf(o.donVi) < 0) throw new Error('Đơn vị báo cáo không hợp lệ.');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(o.ngay) || o.ngay > ch.homNay) throw new Error('Ngày xảy ra không hợp lệ.');
  if (!o.moTa) throw new Error('Vui lòng mô tả sự cố.');
  kiemTra_(o.loaiSC, DM.loaiSC, 'Loại sự cố', true);
  kiemTra_(o.doiTuong, DM.doiTuong, 'Đối tượng xảy ra sự cố', true);
  kiemTra_(o.phanLoaiDau, DM.phanLoaiDau, 'Phân loại ban đầu', true);
  kiemTra_(o.anhHuong, DM.anhHuong, 'Mức độ ảnh hưởng', true);
  kiemTra_(o.nghiemTrong, ch.nghiemTrong, 'Sự cố nghiêm trọng', false);
  var batBuoc = o.anhHuong === 'Nặng' || !!o.nghiemTrong;
  if (batBuoc && (!o.ncTen || !o.ncPhone)) throw new Error('Báo cáo bắt buộc phải ghi họ tên và số điện thoại người báo cáo.');

  var cache = CacheService.getScriptCache();
  var so = Number(cache.get('dem_gui') || 0);
  if (so >= 40) throw new Error('Hệ thống đang nhận quá nhiều báo cáo. Vui lòng thử lại sau ít phút.');
  cache.put('dem_gui', String(so + 1), 600);

  o.hinhThuc = batBuoc ? 'Bắt buộc' : 'Tự nguyện';
  o.trangThai = DM.trangThai[0];
  o.ngayBaoCao = bayGio_();
  o.khoaTraCuu = ngauNhien_(6);
  khoaGhi_(function () {
    var sh = moSheet_('SuCo');
    var nam = o.ngayBaoCao.slice(0, 4);
    var stt = docBang_('SuCo').filter(function (r) { return r[0].indexOf('SC-' + nam) === 0; }).length + 1;
    o.ma = 'SC-' + nam + '-' + ('000000' + stt).slice(-6);
    ghi_(sh, [dong_(o)]);
  });
  return { ma: o.ma, khoaTraCuu: o.khoaTraCuu, batBuoc: batBuoc };
}

/** Người báo cáo theo dõi tiến độ: chỉ trả trạng thái, không trả nội dung sự cố */
function traCuu(ma, khoaTraCuu) {
  var s = docSuCo_().filter(function (x) {
    return x.ma === String(ma).trim().toUpperCase() && x.khoaTraCuu === String(khoaTraCuu).trim().toUpperCase();
  })[0];
  if (!s) throw new Error('Không tìm thấy. Kiểm tra lại mã sự cố và mã tra cứu.');
  return { ma: s.ma, ngayBaoCao: s.ngayBaoCao, trangThai: s.trangThai, mucDo: s.mucDo, phanHoi: s.phanHoi };
}

/* ---------- Cần đăng nhập ---------- */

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

/** QLCL/Ban Giám đốc xem tất cả. Khoa xem sự cố của khoa, không có người bệnh, người báo cáo */
function layDuLieu(token) {
  var nguoi = xacThuc_(token);
  var ds = docSuCo_();
  if (!nguoi.quanTri) {
    var thay = ['ma', 'ngayBaoCao', 'ngay', 'gio', 'khoa', 'viTri', 'hinhThuc', 'loaiSC', 'trangThai', 'xuTri', 'anhHuong', 'nghiemTrong',
      'mucDo', 'nhom', 'chiTiet', 'nguyenNhan', 'nnCuThe', 'khacPhuc', 'khuyenCao', 'khoaXuTri', 'khoaGhiChu', 'yeuCau', 'ngayDong'];
    ds = ds.filter(function (s) { return s.khoa === nguoi.khoa; }).map(function (s) {
      var o = {};
      thay.forEach(function (k) { o[k] = s[k]; });
      o.moTa = s.moTaQLCL || s.moTa; // bản QLCL biên tập được ưu tiên
      return o;
    });
  } else {
    ds.forEach(function (s) { delete s.dong; delete s.khoaTraCuu; });
  }
  return { nguoi: nguoi, homNay: homNay_(), ds: ds };
}

/** QLCL, Ban Giám đốc kiểm tra: lưu, đóng, tạm đóng hoặc trả khoa phân tích */
function xuLy(token, d) {
  var nguoi = xacThuc_(token);
  if (!nguoi.quanTri) throw new Error('Chỉ Phòng QLCL và Ban Giám đốc được xử lý sự cố.');
  var o = {};
  XU_LY.forEach(function (k) { o[k] = chuoi_(d[k], 4000); });
  kiemTra_(o.trangThai, DM.trangThai, 'Trạng thái', true);
  kiemTra_(o.loaiSC, DM.loaiSC, 'Loại sự cố', false);
  kiemTra_(o.mucDo, DM.mucDo, 'Mức độ', false);
  kiemTra_(o.nhom, Object.keys(DM.nhomSuCo).concat(Object.keys(DM.nhomNgoai)), 'Nhóm sự cố', false);
  if (o.trangThai === 'Đã đóng') {
    if (!o.loaiSC || !o.nhom || !(o.nguyenNhan || o.nnCuThe) || !o.khacPhuc || (o.loaiSC === DM.loaiSC[0] && !o.mucDo)) {
      throw new Error('Trước khi đóng cần có: loại sự cố, nhóm sự cố, mức độ (sự cố y khoa), nguyên nhân và hành động khắc phục.');
    }
  }
  if ((o.trangThai === 'Tạm đóng' || o.trangThai === 'Trả khoa phân tích') && !o.yeuCau) {
    throw new Error('Vui lòng ghi ý kiến hoặc lý do ở ô "Ý kiến của QLCL/Ban Giám đốc".');
  }
  khoaGhi_(function () {
    var s = docSuCo_().filter(function (x) { return x.ma === d.ma; })[0];
    if (!s) throw new Error('Không tìm thấy sự cố.');
    XU_LY.forEach(function (k) { s[k] = o[k]; });
    s.ngayDong = o.trangThai === 'Đã đóng' ? (s.ngayDong || homNay_()) : '';
    if ((o.mucDo && 'GHI'.indexOf(o.mucDo) >= 0) || s.nghiemTrong) s.hinhThuc = 'Bắt buộc';
    ghi_(moSheet_('SuCo'), [dong_(s)], s.dong);
  });
  return layDuLieu(token);
}

/** Khoa nơi xảy ra sự cố phân tích ban đầu. d.gui = true thì chuyển QLCL & Ban Giám đốc */
function khoaPhanTich(token, d) {
  var nguoi = xacThuc_(token);
  khoaGhi_(function () {
    var s = docSuCo_().filter(function (x) { return x.ma === d.ma; })[0];
    if (!s || s.khoa !== nguoi.khoa) throw new Error('Sự cố này không thuộc khoa/phòng của bạn.');
    if (s.trangThai !== DM.trangThai[0] && s.trangThai !== DM.trangThai[2]) throw new Error('Sự cố đã chuyển QLCL hoặc đã đóng, không sửa được.');
    KHOA_GHI.forEach(function (k) { s[k] = chuoi_(d[k], 4000); });
    kiemTra_(s.khoaXuTri, DM.khoaXuTri, 'Tình trạng xử trí', !!d.gui);
    if (d.gui) {
      if (!(s.nguyenNhan || s.nnCuThe)) throw new Error('Vui lòng phân tích ít nhất một nguyên nhân trước khi gửi.');
      s.trangThai = DM.trangThai[1];
      s.ngayKhoaGui = bayGio_();
    }
    ghi_(moSheet_('SuCo'), [dong_(s)], s.dong);
  });
  return layDuLieu(token);
}

/* ---------- Nội bộ ---------- */

function xacThuc_(token) {
  var ten = CacheService.getScriptCache().get('tk_' + token);
  var k = ten && docKhoa_().filter(function (x) { return x.ten === ten; })[0];
  if (!k) throw new Error('HET_PHIEN');
  return { khoa: k.ten, quanTri: k.quanTri };
}

function kiemTra_(v, ds, ten, batBuoc) {
  if (!v && batBuoc) throw new Error('Vui lòng chọn: ' + ten);
  if (v && ds.indexOf(v) < 0) throw new Error('Giá trị không hợp lệ: ' + ten);
}

function moSheet_(ten) {
  var id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('Chưa cài đặt: hãy chạy hàm caiDat.');
  return SpreadsheetApp.openById(id).getSheetByName(ten);
}

function taoSheet_(ss, ten, cot) {
  var sh = ss.getSheetByName(ten) || ss.insertSheet(ten);
  sh.getRange(1, 1, 1, cot.length).setValues([cot]).setFontWeight('bold').setBackground('#0f5132').setFontColor('#ffffff');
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
function ghi_(sh, rows, dong) {
  sh.getRange(dong || sh.getLastRow() + 1, 1, rows.length, rows[0].length).setNumberFormat('@')
    .setValues(rows.map(function (r) {
      return r.map(function (x) { return /^[=+\-@]/.test(x) ? "'" + x : x; });
    }));
}

function dong_(o) {
  return COT.map(function (c) { return o[c[0]] || ''; });
}

function docSuCo_() {
  return docBang_('SuCo').map(function (r, i) {
    var o = { dong: i + 2 };
    COT.forEach(function (c, j) { o[c[0]] = r[j] || ''; });
    /* Trạng thái của phiên bản trước */
    var cu = { 'Chờ tiếp nhận': 0, 'Đang phân tích': 0, 'Đang khắc phục': 1 };
    if (cu.hasOwnProperty(o.trangThai)) o.trangThai = DM.trangThai[cu[o.trangThai]];
    return o;
  }).filter(function (o) { return o.ma; });
}

function docKhoa_() {
  return docBang_('KhoaPhong').filter(function (r) { return r[0].trim(); }).map(function (r) {
    return { ten: r[0].trim(), ma: r[1].trim().toUpperCase(), quanTri: r[2].trim().toUpperCase() === 'QUANTRI' };
  });
}

function khoaGhi_(viec) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try { viec(); } finally { lock.releaseLock(); }
}

function chuoi_(x, max) { return String(x == null ? '' : x).trim().slice(0, max || 500); }
function ngauNhien_(n) { return Utilities.getUuid().replace(/-/g, '').slice(0, n).toUpperCase(); }
function homNay_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function bayGio_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'); }
