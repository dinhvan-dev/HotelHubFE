import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Building,
  Hotel,
  BedDouble,
  CreditCard,
  Database,
  Server,
  Layers,
  ShieldCheck,
} from 'lucide-react';

export const AdminSystemLogs: React.FC = () => {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Cấu hình tham số khách sạn */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-black text-slate-900">
            Tham Số Vận Hành Cốt Lõi Của Khách Sạn
          </h2>
          <p className="text-xs text-slate-500">
            Các quy định và tiêu chuẩn phục vụ được áp dụng xuyên suốt toàn hệ thống PMS
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Giờ Nhận Phòng Chuẩn (Check-in)
            </span>
            <p className="text-xl font-black text-slate-900">14:00</p>
            <p className="text-[11px] text-slate-500">Nhận phòng trước 06:00: Phụ thu 100%</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Giờ Trả Phòng Chuẩn (Check-out)
            </span>
            <p className="text-xl font-black text-slate-900">12:00</p>
            <p className="text-[11px] text-slate-500">Trả muộn sau 18:00: Phụ thu 100%</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Tỷ Lệ Đặt Cọc Trực Tuyến
            </span>
            <p className="text-xl font-black text-blue-600">30% Tổng Hóa Đơn</p>
            <p className="text-[11px] text-slate-500">Thanh toán tức thời qua Cổng VNPAY</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Hạn Mức Dọn Buồng Phòng (SLA)
            </span>
            <p className="text-xl font-black text-emerald-600">45 Phút / Phòng</p>
            <p className="text-[11px] text-slate-500">Cảnh báo nhấp nháy đỏ khi quá hạn</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Phương Thức Xác Thực (Auth)
            </span>
            <p className="text-xl font-black text-indigo-600">JWT Bearer Token</p>
            <p className="text-[11px] text-slate-500">Hết hạn sau 24h · Kèm Refresh Token</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
            <span className="text-[11px] font-bold text-slate-400 uppercase">
              Kiểm Kê Minibar Par-Stock
            </span>
            <p className="text-xl font-black text-amber-600">Tự Động Tính Tiền</p>
            <p className="text-[11px] text-slate-500">Ghi nhận phụ thu ngay vào hóa đơn khách</p>
          </div>
        </div>
      </div>

      {/* Thông tin hạ tầng kỹ thuật */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs space-y-4">
        <div>
          <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Server className="w-4 h-4 text-slate-600" />
            Kiến Trúc Hạ Tầng & Cấu Hình Mặc Định
          </h2>
          <p className="text-xs text-slate-500">
            Thông số cấu hình mặc định của các thành phần nền tảng (cổng dịch vụ và vai trò kỹ thuật)
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">PostgreSQL 16</span>
              <Database className="w-4 h-4 text-blue-600" />
            </div>
            <p className="text-xs text-slate-500 mt-2">Cơ sở dữ liệu quan hệ chính</p>
            <p className="text-[11px] font-mono text-slate-600 font-bold mt-1">Cổng mặc định 5432 · JPA/Hibernate</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Redis 7 & Redisson</span>
              <Layers className="w-4 h-4 text-rose-600" />
            </div>
            <p className="text-xs text-slate-500 mt-2">MultiLock & Delayed Queue hủy đơn</p>
            <p className="text-[11px] font-mono text-slate-600 font-bold mt-1">Cổng 6379 · Lock 3-5 phút</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Apache Kafka</span>
              <ShieldCheck className="w-4 h-4 text-purple-600" />
            </div>
            <p className="text-xs text-slate-500 mt-2">Bắn event thông báo email & QR</p>
            <p className="text-[11px] font-mono text-slate-600 font-bold mt-1">Cổng 9092 · Async consumer</p>
          </div>
        </div>
      </div>

      {/* Lối tắt Superuser sang mọi phân hệ nghiệp vụ */}
      <div className="bg-slate-900 rounded-3xl p-6 sm:p-7 text-white shadow-lg space-y-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" /> SUPERUSER DIRECT ACCESS
          </div>
          <h2 className="text-lg font-black text-white mt-1">
            Lối Tắt Đến Tất Cả Các Phân Hệ Vận Hành Khách Sạn
          </h2>
          <p className="text-xs text-slate-400">
            Là Quản trị viên hệ thống, bạn có đặc quyền kiểm tra và hỗ trợ vận hành bất kỳ phân hệ nào
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2">
          <Link
            to="/dashboard/management"
            className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-center space-y-1.5 group"
          >
            <Building className="w-5 h-5 mx-auto text-blue-400 group-hover:scale-110 transition-transform" />
            <span className="block font-bold text-xs text-white">Điều Hành</span>
          </Link>

          <Link
            to="/dashboard/frontoffice"
            className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-center space-y-1.5 group"
          >
            <Hotel className="w-5 h-5 mx-auto text-sky-400 group-hover:scale-110 transition-transform" />
            <span className="block font-bold text-xs text-white">Bàn Lễ Tân</span>
          </Link>

          <Link
            to="/dashboard/bookings"
            className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-center space-y-1.5 group"
          >
            <BedDouble className="w-5 h-5 mx-auto text-amber-400 group-hover:scale-110 transition-transform" />
            <span className="block font-bold text-xs text-white">Đặt Phòng</span>
          </Link>

          <Link
            to="/dashboard/housekeeping"
            className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-center space-y-1.5 group"
          >
            <Sparkles className="w-5 h-5 mx-auto text-emerald-400 group-hover:scale-110 transition-transform" />
            <span className="block font-bold text-xs text-white">Buồng Phòng</span>
          </Link>

          <Link
            to="/dashboard/billing"
            className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-center space-y-1.5 group"
          >
            <CreditCard className="w-5 h-5 mx-auto text-purple-400 group-hover:scale-110 transition-transform" />
            <span className="block font-bold text-xs text-white">Thu Ngân</span>
          </Link>

          <Link
            to="/dashboard/reports"
            className="p-3.5 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700 transition-all text-center space-y-1.5 group"
          >
            <Database className="w-5 h-5 mx-auto text-rose-400 group-hover:scale-110 transition-transform" />
            <span className="block font-bold text-xs text-white">Báo Cáo</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
