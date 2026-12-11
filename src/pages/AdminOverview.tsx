import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  BedDouble,
  Building,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Server,
  Layers,
  Award,
  MapPin,
} from 'lucide-react';
import { propertyApi } from '../features/property/services/propertyApi';
import { ResortZonesPanel } from '../features/property/components/ResortZonesPanel';
import { useDocumentTitle } from '../hooks';
import { AdminStaffTab } from './admin/AdminStaffTab';
import { AdminRoomCategoriesTab } from './admin/AdminRoomCategoriesTab';
import { AdminRoomTypesTab } from './admin/AdminRoomTypesTab';
import { AdminRoomsTab } from './admin/AdminRoomsTab';
import { AdminSystemLogs } from './admin/AdminSystemLogs';

type AdminTab = 'staff' | 'roomCategories' | 'roomTypes' | 'zones' | 'rooms' | 'settings';

export const AdminOverview: React.FC = () => {
  useDocumentTitle('Trung Tâm Quản Trị Hệ Thống - HotelHub');

  const [currentTab, setCurrentTab] = useState<AdminTab>('staff');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  // Lấy dữ liệu tóm tắt phòng, hạng phòng và loại phòng cho KPI cards
  const { data: summaryRes } = useQuery({
    queryKey: ['adminRoomSummary'],
    queryFn: () => propertyApi.getRoomSummary(),
  });

  const { data: categoriesRes } = useQuery({
    queryKey: ['roomCategories'],
    queryFn: () => propertyApi.getRoomCategories(),
  });

  const { data: roomTypesRes } = useQuery({
    queryKey: ['adminRoomTypesSummary'],
    queryFn: () => propertyApi.getRoomTypes(),
  });

  const summary = summaryRes?.data || {
    totalRooms: 0,
    vacantClean: 0,
    occupied: 0,
    vacantDirty: 0,
    outOfService: 0,
  };

  const categoriesList = categoriesRes?.data || [];
  const roomTypesList = roomTypesRes?.data || [];

  return (
    <div className="space-y-6 pb-16 animate-fadeIn">
      {/* 1. TOP HERO BANNER CHO QUẢN TRỊ VIÊN HỆ THỐNG */}
      <div className="rounded-lg bg-[var(--bg-dark)] p-6 sm:p-8 text-white">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-slate-300 text-xs font-medium">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              HOTELHUB ENTERPRISE PMS · QUYỀN HẠN TỐI CAO (SUPERUSER)
            </div>
            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
              Trung Tâm Quản Trị Hệ Thống
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              Quản trị toàn diện nhân sự & phân quyền đa tầng (RBAC), cấu hình danh mục buồng phòng,
              giám sát hạ tầng kỹ thuật và chính sách vận hành của resort.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/dashboard/management"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all border border-white/20 active:scale-95"
            >
              <span>Theo dõi vận hành</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

      {/* Thông báo thao tác */}
      {notice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold rounded-2xl flex items-center justify-between animate-fadeIn shadow-xs">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{notice}</span>
          </div>
          <button
            onClick={() => setNotice('')}
            className="text-xs text-emerald-700 font-semibold hover:underline"
          >
            Đóng
          </button>
        </div>
      )}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-sm font-bold rounded-2xl flex items-center justify-between animate-shake shadow-xs">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={() => setError('')}
            className="text-xs text-rose-700 font-semibold hover:underline"
          >
            Đóng
          </button>
        </div>
      )}

      {/* 2. BỐN THẺ CHỈ SỐ QUẢN TRỊ TỔNG QUAN */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Nhân Sự Hệ Thống
            </span>
            <p className="text-2xl font-black text-slate-900 mt-1">RBAC Active</p>
            <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              Đầy đủ 5 phân quyền
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Hạng & Loại Phòng
            </span>
            <p className="text-2xl font-black text-blue-600 mt-1">
              {categoriesList.length} Hạng · {roomTypesList.length} Loại
            </p>
            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
              Phân cấp Hạng phòng → Loại giường
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Tổng Phòng Vật Lý
            </span>
            <p className="text-2xl font-black text-slate-900 mt-1">{summary.totalRooms} Phòng</p>
            <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1 mt-0.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              {summary.vacantClean} phòng sẵn sàng
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <BedDouble className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              Hạ Tầng Backend
            </span>
            <p className="text-2xl font-black text-indigo-600 mt-1">Java 21</p>
            <span className="text-[11px] text-slate-500 font-medium block mt-0.5">
              Spring Boot 3 · Redisson · Kafka
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Server className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* 3. THANH ĐIỀU HƯỚNG TAB QUẢN TRỊ */}
      <div className="bg-white p-1.5 rounded-2xl border border-slate-200/90 shadow-xs flex flex-wrap gap-1">
        <button
          onClick={() => {
            setCurrentTab('staff');
            setError('');
          }}
          className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            currentTab === 'staff'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Nhân Sự & Phân Quyền ({5})</span>
        </button>

        <button
          onClick={() => {
            setCurrentTab('roomCategories');
            setError('');
          }}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            currentTab === 'roomCategories'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Hạng Phòng ({categoriesList.length})</span>
        </button>

        <button
          onClick={() => {
            setCurrentTab('roomTypes');
            setError('');
          }}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            currentTab === 'roomTypes'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>Loại Phòng ({roomTypesList.length})</span>
        </button>

        <button
          onClick={() => {
            setCurrentTab('zones');
            setError('');
          }}
          className={`flex-1 min-w-[140px] py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            currentTab === 'zones'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <MapPin className="w-4 h-4" />
          <span>Phân Khu Lưu Trú</span>
        </button>

        <button
          onClick={() => {
            setCurrentTab('rooms');
            setError('');
          }}
          className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            currentTab === 'rooms'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <BedDouble className="w-4 h-4" />
          <span>Quản Lý Phòng Vật Lý ({summary.totalRooms})</span>
        </button>

        <button
          onClick={() => {
            setCurrentTab('settings');
            setError('');
          }}
          className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer ${
            currentTab === 'settings'
              ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Server className="w-4 h-4" />
          <span>Hạ Tầng & Vận Hành</span>
        </button>
      </div>

      {/* 4. NỘI DUNG TỪNG PHÂN HỆ QUẢN TRỊ */}
      {currentTab === 'staff' && (
        <AdminStaffTab
          onNotice={(msg) => {
            setNotice(msg);
            setError('');
          }}
          onError={(msg) => {
            setError(msg);
            setNotice('');
          }}
        />
      )}

      {currentTab === 'roomCategories' && (
        <AdminRoomCategoriesTab
          onNotice={(msg) => {
            setNotice(msg);
            setError('');
          }}
          onError={(msg) => {
            setError(msg);
            setNotice('');
          }}
        />
      )}

      {currentTab === 'roomTypes' && (
        <AdminRoomTypesTab
          onNotice={(msg) => {
            setNotice(msg);
            setError('');
          }}
          onError={(msg) => {
            setError(msg);
            setNotice('');
          }}
        />
      )}

      {currentTab === 'zones' && <ResortZonesPanel />}

      {currentTab === 'rooms' && (
        <AdminRoomsTab
          roomTypesList={roomTypesList}
          onNotice={(msg) => {
            setNotice(msg);
            setError('');
          }}
          onError={(msg) => {
            setError(msg);
            setNotice('');
          }}
        />
      )}

      {currentTab === 'settings' && <AdminSystemLogs />}
    </div>
  );
};
