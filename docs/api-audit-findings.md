# Kết quả kiểm tra kết nối API — 29/10/2026

## Phạm vi và bằng chứng

- Đối chiếu controller Java, lời gọi HTTP frontend và Swagger đang chạy tại `http://localhost:8081/hotelhub/v3/api-docs`.
- Có 65 thao tác HTTP trong controller: 64 có lời gọi tương ứng trong frontend; GET `/api/v1/billing/vnpay-ipn` là webhook do VNPAY gọi, không cần nút trên giao diện.
- Đây là bằng chứng kết nối trong mã và tồn tại trên Swagger, chưa phải kiểm thử nghiệp vụ bằng tài khoản thật cho tất cả API.
- Ma trận chi tiết được tạo lại bằng `npm run audit:api`, xem `api-connection-audit.md`.

## Các lỗi đã sửa

| Vấn đề | Thay đổi |
|---|---|
| Có hằng endpoint no-show nhưng chưa có thao tác gọi | Thêm `bookingApi.markNoShow` và xác nhận no-show trong chi tiết booking |
| Thu cọc/hoàn tiền chỉ có service, chưa có UI | Thêm thao tác trên bảng kê; hoàn tiền chỉ ADMIN/MANAGER; thu cọc tiền mặt cho nhân viên có quyền đặt phòng |
| Payload hoàn tiền sai | Gửi `refundAmount`, `paymentMethod`, `reason` theo DTO backend |
| VNPAY hiển thị thành công từ query string và gọi bảng kê bằng transaction reference | Gọi `/vnpay-return` với toàn bộ tham số, dùng kết quả xác minh từ backend; không tự kết luận thành công từ `vnp_ResponseCode` |
| Callback/IPN VNPAY bị yêu cầu JWT | Cho phép GET hai callback; logic backend vẫn xác minh chữ ký |
| Kế toán bị 403 khi đọc bill và ghi nhận thanh toán | Bổ sung ACCOUNTANT cho đúng hai API; không cấp thêm phụ thu/hoàn tiền |
| Thiếu lịch sử booking và xóa hồ sơ khách | Nối API lịch sử vào chi tiết khách, xóa có xác nhận và giới hạn role |
| Giá và số phòng trống đọc sai trường | Ánh xạ `basePrice` → `pricePerNight`, `availableRoomsCount` → `availableCount` |
| Tên/SĐT khách booking, blacklist và số lượt ở đọc sai trường | Adapter ánh xạ tên liên hệ; dùng `status === BLACKLISTED`, `totalStays` |
| Trả phòng dùng booking mẫu và công nợ giả | Nhập mã booking thật; kiểm tra booking đang ở đúng phòng; tải bill thật; chỉ checkout sau tất toán. Không gửi phí hỏng đồ vào checkout vì backend yêu cầu ghi phụ thu/thanh toán trước |
| Tạo booking dùng ID tài khoản nhân viên thay ID hồ sơ khách, sinh CCCD giả | Tra cứu hồ sơ theo SĐT; khách mới cần CCCD thật và tạo hồ sơ CRM |
| API chi tiết/lọc hạng phòng chưa nối | Bổ sung service, chi tiết hạng phòng và lọc từ backend; bỏ dữ liệu mẫu trong RoomsPage |
| Chi tiết công việc và tổng hợp buồng phòng chưa dùng | Thêm API chi tiết và thống kê vệ sinh; hiển thị trong phân hệ buồng phòng |
| Header chống lặp bị CORS chặn khi gọi trực tiếp | Cho phép `Idempotency-Key` trong CORS backend |

## Kiểm tra server thực tế, chỉ đọc

- GET `/api/v1/room-types`: HTTP 200, `success=true`, danh sách rỗng tại thời điểm kiểm tra.
- GET `/api/v1/bookings/availability` với ngày hợp lệ: HTTP 200, `success=true`, danh sách rỗng tại thời điểm kiểm tra.
- GET `/api/v1/billing/vnpay-return` với chữ ký thử không hợp lệ: HTTP 200, envelope thành công nhưng `data.success=false`, đúng với kết quả xác minh. Không gửi giao dịch thanh toán thật.
- Swagger đã có `/api/users/staff/all` và `PUT /api/users/{username}/profile` ở lần kiểm tra gần nhất. Lần kiểm tra trước chúng chưa có: server đã thay đổi trong quá trình làm việc.

## Phần còn chưa có backend

- `/api/v1/reports/revenue`, `/occupancy`, `/revenue-by-room-type`: frontend đã có lời gọi nhưng chưa có controller backend. Không được coi là API đã nối thành công.
- Booking thuộc tài khoản GUEST: backend hiện chỉ cho nhân viên tạo/xem/hủy booking; không có endpoint tự phục vụ gắn quyền sở hữu. Giao diện khách thông báo tính năng chưa sẵn sàng.
- Chưa chạy kiểm thử tạo/xóa nhân sự, đặt phòng, thu tiền và hoàn tiền trên dữ liệu thật.

## Chạy lại kiểm tra

```text
npm run check:api
npm run check:roles
npm run audit:api
npm run build
```

Các thay đổi quyền kế toán, CORS và callback cần backend chạy mã mới. Không suy ra việc đã cập nhật các thay đổi đó chỉ từ sự tồn tại của endpoint trên Swagger.
