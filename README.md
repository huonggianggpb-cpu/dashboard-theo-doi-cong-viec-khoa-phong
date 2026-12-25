# dashboard-theo-doi-cong-viec-khoa-phong

Web theo dõi công việc các khoa/phòng, chạy trên Google Apps Script, dữ liệu lưu trong Google Sheet.

- `Code.gs`: phần máy chủ (dán vào `Mã.gs`)
- `Index.html`: giao diện (tạo tệp HTML tên `Index`)

## Chức năng
Tổng quan hoạt động (lượt khám, phẫu thuật, công suất giường), chỉ số chất lượng theo tháng, báo cáo sự cố y khoa, theo dõi công việc.

Nâng cấp từ bản cũ: dán đè 2 tệp, chạy lại `caiDat` (giữ nguyên dữ liệu), rồi triển khai **phiên bản mới**.

## Cài đặt
1. Dán 2 tệp vào dự án Apps Script rồi lưu.
2. Chọn hàm `caiDat`, bấm **Chạy** và cấp quyền.
3. Mở Google Sheet vừa tạo trên Drive, sheet `KhoaPhong`, để lấy mã đăng nhập.
4. **Triển khai → Ứng dụng web** (Thực thi: Tôi; Truy cập: Bất kỳ ai), rồi mở link `/exec`.

Không đưa mã đăng nhập hoặc dữ liệu bệnh viện vào kho mã này.

## App thứ hai: hoạt động chuyên môn

Thư mục `hoat-dong-chuyen-mon/`. Tạo **dự án Apps Script mới**, dán 2 tệp trong thư mục này, rồi cài đặt theo các bước ở trên.

## App thứ ba: báo cáo sự cố y khoa (TT 43/2018/TT-BYT)

Thư mục `bao-cao-su-co/`. Tạo **dự án Apps Script mới**, dán `Code.gs` vào `Mã.gs` và `Index.html` vào tệp HTML tên `Index`, chạy `caiDat`, rồi triển khai.
Danh mục sự cố nghiêm trọng của bệnh viện được dán vào sheet `SuCoNghiemTrong`, không đưa vào kho mã.
