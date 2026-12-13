# HotelHub Resort & Spa

Giao diện cho hệ thống HotelHub PMS. Khách tra cứu và đặt phòng, villa hoặc bungalow. Nhân viên quản lý đơn, phân khu, công việc buồng phòng và thanh toán theo vai trò.

## Chạy cục bộ

Khởi động backend HotelHub tại `http://localhost:8081/hotelhub`, sau đó chạy tại thư mục frontend.

```powershell
npm ci
npm run dev
```

Vite chạy tại `http://localhost:5173` và chuyển yêu cầu API qua đường dẫn `/hotelhub`.

| Trang | Đường dẫn |
| --- | --- |
| Giới thiệu resort | `/resort` |
| Danh mục phòng, villa và bungalow | `/rooms` |
| Đặt phòng hoặc căn | `/booking` |
| Khu vực nhân viên | `/dashboard` |

### Xem thử trợ lý đặt phòng

Ở chế độ phát triển, có thể mở trợ lý bằng dữ liệu mẫu khi backend chưa chạy.

```powershell
$env:VITE_ASSISTANT_DEMO = 'true'
npm run dev
```

Mở nút **Trợ lý đặt phòng** trên trang chủ. Bản build production kết nối API trợ lý qua phiên đăng nhập của tài khoản khách.

## Kiểm tra

```powershell
npm run build
npm run check:api
npm run check:roles
```
