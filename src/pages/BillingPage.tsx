import { formatCurrency } from '../utils/formatCurrency';
import { PaymentHistory } from '../features/billing/components/PaymentHistory';
import { usePermission } from '../hooks/usePermission';
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { billingApi } from '../features/billing/services/billingApi';
import { InvoiceView } from '../features/billing/components/InvoiceView';
import { CheckOutModal } from '../features/frontoffice/components/CheckOutModal';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useDocumentTitle } from '../hooks';
import { Search, Receipt, RefreshCw, AlertTriangle, FileSpreadsheet } from 'lucide-react';
import type { BillSummaryResponse } from '../features/billing/types/invoice.types';
import { ShiftReportModal } from '../features/billing/components/ShiftReportModal';

export const BillingPage: React.FC = () => {
  const { isAccountant, canCheckOut } = usePermission();
  const pageTitle = isAccountant ? 'Thanh toán & đối soát' : 'Thu ngân & bảng kê';
  useDocumentTitle(pageTitle);

  const [searchParams, setSearchParams] = useSearchParams();
  const initialCode = (searchParams.get('code') || '').trim();

  const [bookingCode, setBookingCode] = useState(initialCode);
  const [prevInitialCode, setPrevInitialCode] = useState(initialCode);
  const [isShiftModalOpen, setIsShiftModalOpen] = useState(false);
  const [checkoutCode, setCheckoutCode] = useState<string | null>(null);

  if (prevInitialCode !== initialCode) {
    setPrevInitialCode(initialCode);
    setBookingCode(initialCode);
  }

  const billQuery = useQuery<BillSummaryResponse, Error>({
    queryKey: ['billSummary', initialCode],
    enabled: Boolean(initialCode),
    retry: false,
    queryFn: async () => {
      let res;
      try {
        res = await billingApi.getBillSummary(initialCode);
      } catch {
        throw new Error(`Không tìm thấy dữ liệu hóa đơn cho mã đặt phòng "${initialCode}". Vui lòng kiểm tra lại.`);
      }
      if (res.success && res.data) {
        return res.data;
      }
      throw new Error(res.message || `Không tìm thấy hóa đơn cho mã đặt phòng "${initialCode}".`);
    },
  });

  const bill = initialCode && !billQuery.isError ? (billQuery.data ?? null) : null;
  const isLoading = billQuery.isFetching;
  const error = initialCode && billQuery.isError ? billQuery.error.message : '';

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const code = bookingCode.trim();
    if (!code) return;
    if (code === initialCode) {
      void billQuery.refetch();
    } else {
      setSearchParams({ code });
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header (ẩn khi in) */}
      <div className="flex flex-wrap items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-800">{pageTitle}</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tra cứu bảng kê hóa đơn tiền phòng, phụ phí dịch vụ minibar và quản lý thanh toán
          </p>
        </div>
        <Button
          variant="secondary"
          onClick={() => setIsShiftModalOpen(true)}
          className="font-bold border-slate-300 hover:bg-slate-50"
        >
          <FileSpreadsheet className="w-4 h-4 mr-1.5 text-blue-600" />
          Báo Cáo Ca Thu Ngân
        </Button>
      </div>

      {/* 2. Thanh tìm kiếm mã đơn (ẩn khi in) */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs print:hidden">
        <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-2">
          <div className="flex-1">
            <Input
              label="Mã đặt phòng"
              placeholder="Nhập mã đặt phòng (VD: BK10001)..."
              value={bookingCode}
              onChange={(e) => setBookingCode(e.target.value)}
              className="font-mono uppercase font-bold"
            />
          </div>
          <Button type="submit" variant="primary" isLoading={isLoading} className="font-bold shrink-0">
            <Search className="w-4 h-4 mr-1.5" /> Tra Cứu
          </Button>

          {bill && (
            <Button
              type="button"
              variant="secondary"
              onClick={() => void billQuery.refetch()}
              isLoading={isLoading}
              title="Làm mới dữ liệu hóa đơn"
              className="shrink-0"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </Button>
          )}
        </form>
      </div>

      {/* 3. Báo lỗi tìm kiếm */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-2xl max-w-xl flex items-center gap-2 print:hidden animate-fadeIn">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {bill && !isLoading && <section aria-label="Tổng hợp bảng kê đang chọn" className="print:hidden space-y-3"><p className="text-sm text-slate-500">Bảng kê {bill.bookingCode} · {bill.guestName}</p><div className="grid sm:grid-cols-3 gap-4">{[{ label: 'Tổng chi phí', value: bill.totalCharges }, { label: 'Đã thanh toán', value: bill.totalPaid }, { label: 'Số dư còn lại', value: bill.balance }].map(item => <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">{item.label}</p><p className="text-2xl font-semibold tabular-nums mt-2">{formatCurrency(item.value)}</p></div>)}</div></section>}
      {isLoading && <p role="status" className="rounded-xl bg-blue-50 p-4 text-blue-800">Đang tải bảng kê…</p>}
      {/* 4. Hiển thị Hóa Đơn Chi Tiết */}
      {bill && !isLoading ? (
        <div className="space-y-6">
          <PaymentHistory key={bill.bookingCode} bill={bill} />
          <InvoiceView bill={bill} onRefresh={() => void billQuery.refetch()}
            onOpenCheckout={canCheckOut && bill.bookingStatus === 'CHECKED_IN'
              ? () => setCheckoutCode(bill.bookingCode) : undefined} />
        </div>
      ) : (
        !isLoading &&
        !error && (
          <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 text-slate-400 max-w-xl mx-auto space-y-2 print:hidden">
            <Receipt className="w-12 h-12 mx-auto text-slate-300" />
            <p className="font-bold text-slate-600 text-sm">Chưa có hóa đơn nào được chọn</p>
            <p className="text-xs text-slate-400 max-w-xs mx-auto">
              Vui lòng nhập mã đặt phòng (ví dụ: BK10001) vào ô tìm kiếm phía trên để tra cứu bảng kê chi phí và in hóa đơn.
            </p>
          </div>
        )
      )}

      {checkoutCode && <CheckOutModal isOpen room={null} initialBookingCode={checkoutCode}
        onClose={() => setCheckoutCode(null)} onSuccess={() => void billQuery.refetch()} />}

      {/* 5. Modal Báo cáo Ca Thu Ngân */}
      <ShiftReportModal
        isOpen={isShiftModalOpen}
        onClose={() => setIsShiftModalOpen(false)}
      />
    </div>
  );
};
