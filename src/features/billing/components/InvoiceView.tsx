import React, { useState } from 'react';
import { BillingOperations } from './BillingOperations';
import type { BillSummaryResponse } from '../types/invoice.types';
import {
  PAYMENT_METHOD_SHORT_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
  type PaymentMethodType,
  type PaymentStatusType,
  type PaymentTypeValue,
} from '../constants/billingConstants';
import { PaymentModal } from './PaymentModal';
import type { CheckoutSettlement } from '../../booking/types/booking.types';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDate } from '../../../utils/formatDate';
import {
  Printer,
  Hotel,
  CheckCircle,
  AlertCircle,
  DollarSign,
  CreditCard,
  User,
  Calendar,
  Phone,
} from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface InvoiceViewProps {
  bill: BillSummaryResponse;
  onPrint?: () => void;
  onRefresh?: () => void;
  onOpenCheckout?: () => void;
  checkout?: {
    enabled: boolean;
    collect: (settlement: CheckoutSettlement, note: string) => Promise<void>;
  };
}

export const InvoiceView: React.FC<InvoiceViewProps> = ({ bill, onPrint, onRefresh, onOpenCheckout, checkout }) => {
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const customerName = bill.guestName || 'Khách lưu trú';
  const totalAmount = bill.totalCharges;
  const totalPaid = bill.totalPaid;
  const balance = bill.balance;
  const isSettled = bill.settled || balance <= 0;

  const handlePrint = () => {
    if (onPrint) {
      onPrint();
    } else {
      window.print();
    }
  };

  return (
    <div className="bg-white rounded-3xl shadow-xs border border-slate-200/90 p-6 sm:p-10 max-w-4xl mx-auto print:border-none print:shadow-none print:p-0 print:m-0">
      <BillingOperations key={bill.bookingCode} bill={bill} onRefresh={() => onRefresh?.()} />
      {/* 1. Header Định danh Doanh nghiệp & Mã hóa đơn */}
      <div className="flex flex-col sm:flex-row justify-between items-start border-b border-slate-200 pb-6 mb-6 gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-xs print:bg-slate-900">
            <Hotel className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">HOTELHUB LUXURY RESORT & PMS</h2>
            <p className="text-xs text-slate-500 mt-0.5">Địa chỉ: 123 Đường Trần Phú, Quận Hải Châu, TP. Đà Nẵng</p>
            <p className="text-xs text-slate-400">MST: 0401234567 • Hotline: (+84) 236 3888 999</p>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <span className="text-[11px] font-bold text-slate-400 block uppercase tracking-wider">
            HÓA ĐƠN THANH TOÁN
          </span>
          <span className="text-xl font-mono font-black text-blue-700 block">{bill.bookingCode}</span>
          <span className="text-[11px] text-slate-400">
            Ngày in: {formatDate(new Date().toISOString())}
          </span>
        </div>
      </div>

      {/* 2. Thông tin Khách hàng & Phòng lưu trú */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs text-slate-600 mb-6 p-4 bg-slate-50/80 rounded-2xl border border-slate-100 print:bg-transparent print:border print:border-slate-300">
        <div>
          <span className="text-slate-400 block text-[11px] flex items-center gap-1 mb-1">
            <User className="w-3.5 h-3.5 text-blue-600" /> Khách hàng:
          </span>
          <strong className="text-sm font-bold text-slate-900 block">{customerName}</strong>
          {bill.guestPhone && (
            <span className="text-slate-500 flex items-center gap-1 mt-0.5">
              <Phone className="w-3 h-3" /> {bill.guestPhone}
            </span>
          )}
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] flex items-center gap-1 mb-1">
            <Hotel className="w-3.5 h-3.5 text-blue-600" /> Phòng & Hạng:
          </span>
          <strong className="text-sm font-bold text-slate-900 block">
            {bill.roomNumber ? `Phòng ${bill.roomNumber}` : 'Chưa nhận phòng'}
          </strong>
          <span className="text-slate-500">{bill.roomTypeName || 'Tiêu chuẩn'}</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] flex items-center gap-1 mb-1">
            <Calendar className="w-3.5 h-3.5 text-blue-600" /> Nhận phòng:
          </span>
          <strong className="text-slate-800 block">{formatDate(bill.checkInDate)}</strong>
          <span className="text-slate-400 text-[10px]">Từ 14:00</span>
        </div>

        <div>
          <span className="text-slate-400 block text-[11px] flex items-center gap-1 mb-1">
            <Calendar className="w-3.5 h-3.5 text-blue-600" /> Trả phòng:
          </span>
          <strong className="text-slate-800 block">{formatDate(bill.checkOutDate)}</strong>
          <span className="text-slate-400 text-[10px]">Trước 12:00</span>
        </div>
      </div>

      {/* 3. Bảng kê Chi phí phát sinh (Charges) */}
      <div className="mb-6">
        <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
          <DollarSign className="w-4 h-4 text-blue-600" /> Bảng Kê Chi Tiết Chi Phí & Dịch Vụ
        </h4>
        <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
          <table className="w-full text-left">
            <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
              <tr>
                <th className="p-3 w-12 text-center">STT</th>
                <th className="p-3">Khoản mục / Dịch vụ</th>
                <th className="p-3 text-center w-24">Số lượng</th>
                <th className="p-3 text-right w-32">Đơn giá</th>
                <th className="p-3 text-right w-36">Thành tiền</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bill.charges && bill.charges.length > 0 ? (
                bill.charges.map((c, idx) => (
                  <tr key={c.id || c.bookingChargeId || idx} className="hover:bg-slate-50/50">
                    <td className="p-3 text-center text-slate-400 font-medium">{idx + 1}</td>
                    <td className="p-3 text-slate-700">
                      <span className="font-semibold text-slate-900 block">{c.description}</span>
                      <span className="text-[10px] text-slate-400 uppercase font-mono">
                        Mã loại: {c.chargeType}
                      </span>
                    </td>
                    <td className="p-3 text-center font-medium text-slate-800">{c.quantity || 1}</td>
                    <td className="p-3 text-right text-slate-600">
                      {formatCurrency(c.unitPrice || c.amount)}
                    </td>
                    <td className="p-3 text-right font-bold text-slate-900">
                      {formatCurrency(c.amount)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">
                    Chưa có khoản chi phí phát sinh nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. Bảng kê Lịch sử các lần Thanh toán (Payments Audit Log) */}
      {bill.payments && bill.payments.length > 0 && (
        <div className="mb-6">
          <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
            <CreditCard className="w-4 h-4 text-emerald-600" /> Lịch Sử Các Đợt Thanh Toán / Đặt Cọc
          </h4>
          <div className="border border-slate-200 rounded-xl overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-2.5 w-12 text-center">STT</th>
                  <th className="p-2.5">Hình thức</th>
                  <th className="p-2.5">Loại thanh toán</th>
                  <th className="p-2.5">Mã giao dịch</th>
                  <th className="p-2.5 text-right">Số tiền</th>
                  <th className="p-2.5 text-center">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bill.payments.map((p, idx) => {
                  const isRefund = p.paymentType === 'REFUND';
                  return (
                    <tr key={p.id || p.paymentId || idx} className="hover:bg-slate-50/50">
                      <td className="p-2.5 text-center text-slate-400">{idx + 1}</td>
                      <td className="p-2.5 font-medium text-slate-800">
                        {PAYMENT_METHOD_SHORT_LABELS[p.paymentMethod as PaymentMethodType] ?? p.paymentMethod}
                      </td>
                      <td className="p-2.5 text-slate-600">
                        {PAYMENT_TYPE_LABELS[p.paymentType as PaymentTypeValue] ?? p.paymentType}
                      </td>
                      <td className="p-2.5 font-mono text-slate-500">{p.paymentCode || 'N/A'}</td>
                      <td
                        className={`p-2.5 text-right font-bold tabular-nums ${
                          isRefund ? 'text-rose-600' : 'text-emerald-600'
                        }`}
                      >
                        {isRefund ? '-' : ''}
                        {formatCurrency(p.amount)}
                      </td>
                      <td className="p-2.5 text-center">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                            p.paymentStatus === 'FAILED'
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : p.paymentStatus === 'PENDING'
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {PAYMENT_STATUS_LABELS[p.paymentStatus as PaymentStatusType] ?? p.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. Tổng kết Tài chính */}
      <div className="border-t-2 border-slate-200 pt-4 space-y-2 text-xs sm:text-sm">
        <div className="flex justify-between text-slate-600">
          <span>Tổng chi phí dịch vụ & phòng:</span>
          <span className="font-bold text-slate-900">{formatCurrency(totalAmount)}</span>
        </div>

        <div className="flex justify-between text-emerald-700">
          <span>Đã thanh toán (Cọc & Thanh toán trước):</span>
          <span className="font-bold">-{formatCurrency(totalPaid)}</span>
        </div>

        <div className="flex justify-between text-base sm:text-lg font-black pt-3 border-t border-dashed border-slate-200">
          <span className="text-slate-900">SỐ TIỀN CÒN PHẢI THU:</span>
          <span className={balance > 0 ? 'text-rose-600' : 'text-emerald-600'}>
            {formatCurrency(balance)}
          </span>
        </div>
      </div>

      {/* 6. Khung Chữ Ký Chuẩn Pháp Lý Kế Toán (Hiển thị khi in ấn) */}
      <div className="mt-12 pt-6 grid grid-cols-3 gap-4 text-center text-xs text-slate-700 border-t border-slate-200 print:mt-16">
        <div>
          <strong className="block font-bold">Khách Hàng</strong>
          <span className="text-[10px] text-slate-400 block italic">(Ký và ghi rõ họ tên)</span>
          <div className="h-20" />
          <span className="text-xs font-semibold text-slate-800">{customerName}</span>
        </div>

        <div>
          <strong className="block font-bold">Lễ Tân / Người Lập Phiếu</strong>
          <span className="text-[10px] text-slate-400 block italic">(Ký và ghi rõ họ tên)</span>
          <div className="h-20" />
          <span className="text-xs font-semibold text-slate-800">Lễ Tân Trực</span>
        </div>

        <div>
          <strong className="block font-bold">Thu Ngân / Kế Toán</strong>
          <span className="text-[10px] text-slate-400 block italic">(Ký và ghi rõ họ tên)</span>
          <div className="h-20" />
          <span className="text-xs font-semibold text-slate-800">Bộ Phận Thu Ngân</span>
        </div>
      </div>

      {/* 7. Thanh công cụ hành động (Ẩn hoàn toàn khi in @media print) */}
      <div className="mt-8 flex flex-col sm:flex-row items-center justify-between pt-4 border-t border-slate-100 gap-3 print:hidden">
        <div className="flex items-center gap-2">
          {isSettled ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-1.5 rounded-full border border-emerald-200">
              <CheckCircle className="w-4 h-4 text-emerald-600" /> Đã tất toán toàn bộ hóa đơn
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 px-3.5 py-1.5 rounded-full border border-rose-200">
              <AlertCircle className="w-4 h-4 text-rose-600" /> Còn dư nợ cần thanh toán
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {onOpenCheckout && (
            <Button size="sm" onClick={onOpenCheckout}>
              <CreditCard className="w-4 h-4" /> Tất toán &amp; trả phòng
            </Button>
          )}
          {!onOpenCheckout && balance > 0 && (
            <Button
              variant="primary"
              size="sm"
              disabled={checkout !== undefined && !checkout.enabled}
              onClick={() => setIsPaymentModalOpen(true)}
              className="font-bold shadow-xs"
            >
              <CreditCard className="w-4 h-4 mr-1.5" /> {checkout ? 'Tất toán & trả phòng' : 'Thanh toán số dư'}
            </Button>
          )}

          <Button variant="outline" size="sm" onClick={handlePrint} className="font-semibold">
            <Printer className="w-4 h-4 mr-1.5" /> In hóa đơn
          </Button>
        </div>
      </div>

      {/* Modal tất toán phần nợ còn lại */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        bookingCode={bill.bookingCode}
        balance={balance}
        vnpayPaymentType={bill.bookingStatus === 'PENDING' ? 'FULL_PAYMENT' : 'SETTLEMENT'}
        onCheckoutPayment={checkout?.collect}
        onSuccess={() => {
          setIsPaymentModalOpen(false);
          if (onRefresh) onRefresh();
        }}
      />
    </div>
  );
};
