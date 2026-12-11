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

## Kiểm tra

```powershell
npm run build
npm run check:api
npm run check:roles
```
