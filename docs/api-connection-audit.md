# Đối chiếu API HotelHub

Bảng được tạo từ controller Java, các lời gọi HTTP trong frontend và Swagger tại localhost:8081/hotelhub. Chỉ kiểm tra Swagger bằng GET; không đăng nhập hoặc gửi giao dịch/xóa dữ liệu.

**Có lời gọi HTTP trong mã không đồng nghĩa đã kiểm thử thành công bằng tài khoản thật.** Cột Swagger xác nhận phiên bản server đang chạy có khai báo endpoint, không xác nhận quyền hoặc kết quả nghiệp vụ.

| API chuẩn hóa | Controller | Lời gọi HTTP trong frontend | Swagger đang chạy |
|---|---|---|---|
| `DELETE /api/users/{param}` | UserController.java | src/pages/admin/AdminStaffTab.tsx | Chưa xác minh |
| `DELETE /api/v1/guests/{param}` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `DELETE /api/v1/guests/{param}/blacklist` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `DELETE /api/v1/room-categories/{param}` | RoomCategoryController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `DELETE /api/v1/room-types/{param}` | RoomTypeController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `DELETE /api/v1/rooms/{param}` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/users/{param}` | UserController.java | src/pages/admin/AdminStaffTab.tsx | Chưa xác minh |
| `GET /api/users/me` | UserController.java | src/pages/GuestAccountPage.tsx | Chưa xác minh |
| `GET /api/users/staff` | UserController.java | src/features/housekeeping/components/CreateCleaningTask.tsx<br>src/pages/StaffManagementPage.tsx | Chưa xác minh |
| `GET /api/users/staff/all` | UserController.java | src/pages/admin/AdminStaffTab.tsx | Chưa xác minh |
| `GET /api/v1/billing/bills/{param}` | BillingController.java | src/features/billing/services/billingApi.ts | Chưa xác minh |
| `GET /api/v1/billing/shift-report` | BillingController.java | src/features/billing/services/billingApi.ts | Chưa xác minh |
| `GET /api/v1/billing/vnpay-ipn` | BillingController.java | Webhook VNPAY gọi server; không có nút frontend | Chưa xác minh |
| `GET /api/v1/billing/vnpay-return` | BillingController.java | src/features/billing/services/billingApi.ts | Chưa xác minh |
| `GET /api/v1/bookings` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `GET /api/v1/bookings/{param}` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `GET /api/v1/bookings/{param}/suggested-rooms` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `GET /api/v1/bookings/availability` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `GET /api/v1/bookings/code/{param}` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `GET /api/v1/bookings/my` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `GET /api/v1/bookings/my/{param}` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `GET /api/v1/guests` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `GET /api/v1/guests/{param}` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `GET /api/v1/guests/{param}/bookings` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `GET /api/v1/guests/lookup` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `GET /api/v1/guests/lookup/phone` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `GET /api/v1/guests/me` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `GET /api/v1/housekeeping/summary` | HousekeepingController.java | src/features/housekeeping/services/housekeepingApi.ts | Chưa xác minh |
| `GET /api/v1/housekeeping/tasks` | HousekeepingController.java | src/features/housekeeping/services/housekeepingApi.ts | Chưa xác minh |
| `GET /api/v1/housekeeping/tasks/{param}` | HousekeepingController.java | src/features/housekeeping/services/housekeepingApi.ts | Chưa xác minh |
| `GET /api/v1/reports/occupancy` | ReportController.java | src/features/report/services/reportApi.ts | Chưa xác minh |
| `GET /api/v1/reports/revenue` | ReportController.java | src/features/report/services/reportApi.ts | Chưa xác minh |
| `GET /api/v1/reports/revenue-by-room-type` | ReportController.java | src/features/report/services/reportApi.ts | Chưa xác minh |
| `GET /api/v1/room-categories` | RoomCategoryController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/room-categories/{param}` | RoomCategoryController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/room-categories/admin` | RoomCategoryController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/room-types` | RoomTypeController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/room-types/{param}` | RoomTypeController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/room-types/admin` | RoomTypeController.java | src/pages/admin/AdminRoomTypesTab.tsx | Chưa xác minh |
| `GET /api/v1/room-types/code/{param}` | RoomTypeController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/room-types/filter` | RoomTypeController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/rooms` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/rooms/{param}` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/rooms/available` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/rooms/floor-plan` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/rooms/number/{param}` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `GET /api/v1/rooms/summary` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `PATCH /api/users/{param}/status` | UserController.java | src/pages/admin/AdminStaffTab.tsx | Chưa xác minh |
| `PATCH /api/v1/guests/{param}/blacklist` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `PATCH /api/v1/housekeeping/tasks/{param}/complete` | HousekeepingController.java | src/features/housekeeping/services/housekeepingApi.ts | Chưa xác minh |
| `PATCH /api/v1/housekeeping/tasks/{param}/start` | HousekeepingController.java | src/features/housekeeping/services/housekeepingApi.ts | Chưa xác minh |
| `PATCH /api/v1/rooms/{param}/status` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `POST /api/auth/login` | AuthController.java | src/features/auth/services/authApi.ts | Chưa xác minh |
| `POST /api/auth/refresh-token` | AuthController.java | src/features/auth/services/authApi.ts | Chưa xác minh |
| `POST /api/auth/register` | AuthController.java | src/features/auth/services/authApi.ts | Chưa xác minh |
| `POST /api/users/staff` | UserController.java | src/pages/admin/AdminStaffTab.tsx<br>src/pages/StaffManagementPage.tsx | Chưa xác minh |
| `POST /api/v1/billing/charges` | BillingController.java | src/features/billing/services/billingApi.ts<br>src/features/frontoffice/services/frontofficeApi.ts | Chưa xác minh |
| `POST /api/v1/billing/deposits` | BillingController.java | src/features/billing/services/billingApi.ts | Chưa xác minh |
| `POST /api/v1/billing/payments` | BillingController.java | src/features/billing/services/billingApi.ts | Chưa xác minh |
| `POST /api/v1/billing/refunds` | BillingController.java | src/features/billing/services/billingApi.ts | Chưa xác minh |
| `POST /api/v1/billing/vnpay/create-payment-url` | BillingController.java | src/features/billing/services/billingApi.ts | Chưa xác minh |
| `POST /api/v1/bookings` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `POST /api/v1/bookings/{param}/cancel` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `POST /api/v1/bookings/{param}/check-in` | BookingController.java | src/features/frontoffice/services/frontofficeApi.ts | Chưa xác minh |
| `POST /api/v1/bookings/{param}/check-out` | BookingController.java | src/features/frontoffice/services/frontofficeApi.ts | Chưa xác minh |
| `POST /api/v1/bookings/{param}/no-show` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `POST /api/v1/bookings/my` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `POST /api/v1/bookings/my/{param}/cancel` | BookingController.java | src/features/booking/services/bookingApi.ts | Chưa xác minh |
| `POST /api/v1/guests` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `POST /api/v1/housekeeping/tasks` | HousekeepingController.java | src/features/housekeeping/services/housekeepingApi.ts | Chưa xác minh |
| `POST /api/v1/room-categories` | RoomCategoryController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `POST /api/v1/room-types` | RoomTypeController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `POST /api/v1/rooms` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `PUT /api/users/{param}/profile` | UserController.java | src/pages/admin/AdminStaffTab.tsx | Chưa xác minh |
| `PUT /api/users/{param}/roles` | UserController.java | src/pages/admin/AdminStaffTab.tsx | Chưa xác minh |
| `PUT /api/users/me` | UserController.java | src/features/auth/components/AccountSettings.tsx | Chưa xác minh |
| `PUT /api/users/me/change-password` | UserController.java | src/features/auth/components/AccountSettings.tsx | Chưa xác minh |
| `PUT /api/v1/guests/{param}` | GuestController.java | src/features/guest/services/guestApi.ts | Chưa xác minh |
| `PUT /api/v1/room-categories/{param}` | RoomCategoryController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `PUT /api/v1/room-types/{param}` | RoomTypeController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |
| `PUT /api/v1/rooms/{param}` | RoomController.java | src/features/property/services/propertyApi.ts | Chưa xác minh |

## Lời gọi frontend chưa có controller trong source


## Hàm service chưa thấy nơi sử dụng

Các API đọc thay thế có thể chưa cần màn hình riêng. Danh sách này phân biệt việc có hàm service với việc đã gọi hàm đó.

- `authApi.refreshToken` — src/features/auth/services/authApi.ts
- `propertyApi.getRoomCategoryById` — src/features/property/services/propertyApi.ts
- `propertyApi.getAvailableRooms` — src/features/property/services/propertyApi.ts

## Giới hạn

- Tham số URL được chuẩn hóa thành `{param}` để so sánh các tên id khác nhau.
- Lời gọi qua biến URL hoặc abstraction khác cần đối chiếu thủ công.
- Backend đang chạy phải được cập nhật/khởi động lại nếu cột Swagger báo chưa có endpoint mới.
- API booking self-service của GUEST (`/api/v1/bookings/my`) và API báo cáo (`/api/v1/reports/*`) đã được triển khai và kết nối trên frontend; riêng webhook VNPAY IPN do server VNPAY gọi trực tiếp.
