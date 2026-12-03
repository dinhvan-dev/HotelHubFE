import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { billingApi } from '../services/billingApi';
import { Modal } from '../../../components/ui/Modal';
import { Button } from '../../../components/ui/Button';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDateTime } from '../../../utils/formatDate';
import {
  FileSpreadsheet,
  Banknote,
  CreditCard,
  RotateCcw,
  Receipt,
  RefreshCw,
  AlertCircle,
  Clock,
  ArrowDownRight,
  Wallet,
} from 'lucide-react';
import {
  PAYMENT_METHOD_SHORT_LABELS,
  PAYMENT_TYPE_LABELS,
  type PaymentMethodType,
  type PaymentTypeValue,
} from '../constants/billingConstants';
import { useAuthStore } from '../../../stores';

interface ShiftReportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShiftReportModal: React.FC<ShiftReportModalProps> = ({ isOpen, onClose }) => {
  const currentUser = useAuthStore((s) => s.user);
  const [filterStaff] = useState<string>('');

  const {
    data: reportRes,
    isLoading,
    isError,
    error,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['shiftReport', filterStaff],
    queryFn: () =>
      billingApi.getShiftReport({
        staffUsername: filterStaff.trim() || undefined,
      }),
    enabled: isOpen,
  });

  const report = reportRes?.data;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Báo Cáo Đối Soát Ca Thu Ngân"
      maxWidth="4xl"
    >
      <div className="space-y-6">
        {/* Top Info Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-blue-700">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Thu ngân: {report?.staffUsername || currentUser?.username || 'Tất cả'}
              </p>
              <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                <Clock className="w-3.5 h-3.5" />
                {report?.fromTime ? formatDateTime(report.fromTime) : 'Đầu ca'} —{' '}
                {report?.toTime ? formatDateTime(report.toTime) : 'Hiện tại'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => refetch()}
              disabled={isLoading || isRefetching}
            >
              <RefreshCw className={`w-4 h-4 mr-1.5 ${isRefetching ? 'animate-spin' : ''}`} />
              Làm mới
            </Button>
          </div>
        </div>

        {/* 4 Trạng thái: Loading, Error, Empty, Success */}
        {isLoading ? (
          <div className="py-12 flex justify-center">
            <LoadingSpinner size="lg" text="Đang tải dữ liệu ca thu ngân..." />
          </div>
        ) : isError ? (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-rose-600 mx-auto" />
            <p className="text-sm font-medium text-rose-800">
              {error instanceof Error ? error.message : 'Không tải được báo cáo ca thu ngân.'}
            </p>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              Thử lại
            </Button>
          </div>
        ) : !report ? (
          <div className="py-12 text-center text-slate-500 space-y-2">
            <Receipt className="w-8 h-8 mx-auto text-slate-400" />
            <p className="text-sm">Chưa có dữ liệu ca thu ngân.</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* KPI Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {/* Tiền mặt trong két */}
              <div className="rounded-2xl p-4 bg-emerald-50 border border-emerald-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-800">Tiền mặt trong két</span>
                  <Banknote className="w-4 h-4 text-emerald-700" />
                </div>
                <p className="text-lg font-bold text-emerald-900 mt-2 tabular-nums">
                  {formatCurrency(report.netCashInHand || 0)}
                </p>
                <p className="text-[11px] text-emerald-700 mt-0.5">Tiền mặt thực tế bàn giao</p>
              </div>

              {/* Thu tiền mặt */}
              <div className="rounded-2xl p-4 bg-blue-50 border border-blue-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-blue-800">Tổng thu tiền mặt</span>
                  <ArrowDownRight className="w-4 h-4 text-blue-700" />
                </div>
                <p className="text-lg font-bold text-blue-900 mt-2 tabular-nums">
                  {formatCurrency(report.totalCashCollected || 0)}
                </p>
                <p className="text-[11px] text-blue-700 mt-0.5">Tiền mặt thu tại quầy</p>
              </div>

              {/* Thu online VNPAY */}
              <div className="rounded-2xl p-4 bg-indigo-50 border border-indigo-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-indigo-800">Thu qua VNPAY</span>
                  <CreditCard className="w-4 h-4 text-indigo-700" />
                </div>
                <p className="text-lg font-bold text-indigo-900 mt-2 tabular-nums">
                  {formatCurrency(report.totalVnPayCollected || 0)}
                </p>
                <p className="text-[11px] text-indigo-700 mt-0.5">Chuyển khoản qua cổng</p>
              </div>

              {/* Thu qua Ví HotelHub */}
              <div className="rounded-2xl p-4 bg-violet-50 border border-violet-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-violet-800">Thu qua Ví HotelHub</span>
                  <Wallet className="w-4 h-4 text-violet-700" />
                </div>
                <p className="text-lg font-bold text-violet-900 mt-2 tabular-nums">
                  {formatCurrency(report.totalWalletCollected || 0)}
                </p>
                <p className="text-[11px] text-violet-700 mt-0.5">Khấu trừ số dư Ví khách</p>
              </div>

              {/* Tổng hoàn tiền */}
              <div className="rounded-2xl p-4 bg-amber-50 border border-amber-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-800">Tổng tiền đã hoàn</span>
                  <RotateCcw className="w-4 h-4 text-amber-700" />
                </div>
                <p className="text-lg font-bold text-amber-900 mt-2 tabular-nums">
                  {formatCurrency(report.totalRefunded || 0)}
                </p>
                <p className="text-[11px] text-amber-700 mt-0.5">Hoàn về Ví / Tiền mặt</p>
              </div>
            </div>

            {/* Chi tiết giao dịch trong ca */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-slate-600" />
                  Danh sách giao dịch trong ca ({report.transactionCount || report.transactions?.length || 0})
                </h4>
              </div>

              {(!report.transactions || report.transactions.length === 0) ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-xs text-slate-500">Chưa có giao dịch phát sinh trong ca này.</p>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-72 overflow-y-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200 sticky top-0">
                      <tr>
                        <th className="py-2.5 px-3">Mã GD</th>
                        <th className="py-2.5 px-3">Hình thức</th>
                        <th className="py-2.5 px-3">Loại GD</th>
                        <th className="py-2.5 px-3 text-right">Số tiền</th>
                        <th className="py-2.5 px-3">Thời gian</th>
                        <th className="py-2.5 px-3">Ghi chú</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {report.transactions.map((tx, idx) => (
                        <tr key={tx.id || tx.paymentId || idx} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 font-mono font-medium text-slate-800">
                            {tx.paymentCode || tx.id || `TX-${idx + 1}`}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                tx.paymentMethod === 'WALLET'
                                  ? 'bg-violet-100 text-violet-800'
                                  : tx.paymentMethod === 'VN_PAY'
                                    ? 'bg-indigo-100 text-indigo-800'
                                    : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {PAYMENT_METHOD_SHORT_LABELS[tx.paymentMethod as PaymentMethodType] ?? tx.paymentMethod}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 font-medium text-slate-700">
                            {PAYMENT_TYPE_LABELS[tx.paymentType as PaymentTypeValue] ?? tx.paymentType}
                          </td>
                          <td
                            className={`py-2.5 px-3 text-right font-bold tabular-nums ${
                              tx.paymentType === 'REFUND' ? 'text-rose-700' : 'text-slate-900'
                            }`}
                          >
                            {tx.paymentType === 'REFUND' ? '-' : ''}
                            {formatCurrency(tx.amount)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 whitespace-nowrap">
                            {tx.createdAt ? formatDateTime(tx.createdAt) : '—'}
                          </td>
                          <td className="py-2.5 px-3 text-slate-500 truncate max-w-[150px]">
                            {tx.note || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </Modal>
  );
};
