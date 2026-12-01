import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { guestApi } from '../features/guest/services/guestApi';
import { GuestFilterBar } from '../features/guest/components/GuestFilterBar';
import { GuestTable } from '../features/guest/components/GuestTable';
import { GuestDetailModal } from '../features/guest/components/GuestDetailModal';
import { GuestFormModal } from '../features/guest/components/GuestFormModal';
import { BlacklistModal } from '../features/guest/components/BlacklistModal';
import type { GuestResponse } from '../features/guest/types/guest.types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { Button } from '../components/ui/Button';
import { useDocumentTitle } from '../hooks';
import { RefreshCw, Users, Crown, ShieldAlert } from 'lucide-react';

export const GuestsPage: React.FC = () => {
  useDocumentTitle('Quản Lý Hồ Sơ Khách Hàng (CRM)');

  const [keyword, setKeyword] = useState('');
  const [detailError, setDetailError] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'ALL' | 'ACTIVE' | 'VIP' | 'BLACKLISTED'>(
    'ALL'
  );

  // Modals state
  const [selectedGuest, setSelectedGuest] = useState<GuestResponse | null>(null);
  const [guestToEdit, setGuestToEdit] = useState<GuestResponse | null>(null);
  const [blacklistGuest, setBlacklistGuest] = useState<GuestResponse | null>(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isBlacklistOpen, setIsBlacklistOpen] = useState(false);

  const {
    data: res,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['guests', keyword],
    queryFn: () => guestApi.searchGuests({ keyword: keyword.trim() || undefined }, 0, 100),
  });

  const rawGuests = useMemo(() => res?.data?.items || [], [res?.data?.items]);

  // Lọc theo tabs: ALL, ACTIVE, VIP, BLACKLISTED
  const filteredGuests = useMemo(() => {
    return rawGuests.filter((g) => {
      if (selectedFilter === 'ACTIVE') {
        return !g.isBlacklisted;
      }
      if (selectedFilter === 'VIP') {
        return g.vip || (g.totalBookings || 0) >= 10;
      }
      if (selectedFilter === 'BLACKLISTED') {
        return Boolean(g.isBlacklisted);
      }
      return true;
    });
  }, [rawGuests, selectedFilter]);

  // Thống kê nhanh
  const totalCount = rawGuests.length;
  const vipCount = rawGuests.filter((g) => g.vip || (g.totalBookings || 0) >= 10).length;
  const blacklistedCount = rawGuests.filter((g) => g.isBlacklisted).length;

  return (
    <div className="space-y-6">
      {/* 1. Header & Nút Làm Mới */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-800">Quản Lý Hồ Sơ Khách Hàng (CRM)</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Hồ sơ nhân thân, khai báo định danh CCCD/Passport, phân hạng VIP và quản lý danh sách đen
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => refetch()}
          isLoading={isRefetching}
          className="self-start sm:self-auto font-bold"
        >
          <RefreshCw className={`w-4 h-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
          Làm mới
        </Button>
      </div>

      {/* 2. Thẻ KPI Tổng Hợp CRM */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
              Tổng Khách Hàng
            </span>
            <span className="text-2xl font-black text-slate-900 mt-0.5 block">{totalCount}</span>
            <span className="text-[10px] text-slate-400">hồ sơ đã lưu trữ</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">
              Khách Hàng VIP
            </span>
            <span className="text-2xl font-black text-amber-700 mt-0.5 block">{vipCount}</span>
            <span className="text-[10px] text-amber-600 font-bold">Thành viên thân thiết</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Crown className="w-5 h-5 fill-current" />
          </div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">
              Danh Sách Đen (Blacklist)
            </span>
            <span className="text-2xl font-black text-rose-700 mt-0.5 block">
              {blacklistedCount}
            </span>
            <span className="text-[10px] text-rose-600 font-semibold">Cần chặn khi nhận phòng</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. Thanh Bộ Lọc & Tìm Kiếm */}
      <GuestFilterBar
        keyword={keyword}
        onKeywordChange={setKeyword}
        selectedFilter={selectedFilter}
        onFilterChange={setSelectedFilter}
        onAddNewGuest={() => {
          setGuestToEdit(null);
          setIsFormOpen(true);
        }}
      />
      {detailError && <p role="alert" className="bg-rose-50 text-rose-800 p-4 rounded-xl">{detailError}</p>}

      {/* 4. Bảng Danh Sách Khách Hàng (Masking PII & Phân hạng) */}
      {isLoading ? (
        <LoadingSpinner text="Đang tải danh sách hồ sơ khách hàng..." />
      ) : (
        <GuestTable
          guests={filteredGuests}
          onViewDetail={async (g) => {
            setDetailError('');
            try {
              const result = await guestApi.getGuestById(g.id);
              if (!result.success) throw new Error(result.message);
              setSelectedGuest(result.data);
              setIsDetailOpen(true);
            } catch { setDetailError('Không tải được hồ sơ chi tiết của khách. Vui lòng thử lại.'); }
          }}
          onEditGuest={(g) => {
            setGuestToEdit(g);
            setIsFormOpen(true);
          }}
          onToggleBlacklist={(g) => {
            setBlacklistGuest(g);
            setIsBlacklistOpen(true);
          }}
        />
      )}

      {/* 5. Modal Xem Chi Tiết Hồ Sơ */}
      <GuestDetailModal
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        guest={selectedGuest}
        onEdit={(g) => {
          setGuestToEdit(g);
          setIsFormOpen(true);
        }}
        onToggleBlacklist={(g) => {
          setBlacklistGuest(g);
          setIsBlacklistOpen(true);
        }}
      />

      {/* 6. Modal Tạo Mới / Chỉnh Sửa Hồ Sơ */}
      <GuestFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        guestToEdit={guestToEdit}
        onSuccess={() => {
          refetch();
        }}
      />

      {/* 7. Modal Quản Lý Danh Sách Đen (Blacklist) */}
      <BlacklistModal
        isOpen={isBlacklistOpen}
        onClose={() => setIsBlacklistOpen(false)}
        guest={blacklistGuest}
        onSuccess={() => {
          refetch();
          setIsDetailOpen(false);
        }}
      />
    </div>
  );
};
