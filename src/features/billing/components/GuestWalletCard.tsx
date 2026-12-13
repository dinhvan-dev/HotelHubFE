import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Wallet,
  PlusCircle,
  RefreshCw,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
  ShieldCheck,
  Clock,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  CreditCard,
} from 'lucide-react';
import { walletApi } from '../services/walletApi';
import type {
  WalletTransactionStatus,
  WalletTransactionType,
} from '../types/invoice.types';
import { Button } from '../../../components/ui/Button';
import { Modal } from '../../../components/ui/Modal';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner';
import { formatCurrency } from '../../../utils/formatCurrency';
import { formatDateTime } from '../../../utils/formatDate';

const TOPUP_PRESETS = [200000, 500000, 1000000, 2000000, 5000000];

const TX_TYPE_META: Record<
  WalletTransactionType,
  { label: string; isCredit: boolean; badgeClass: string }
> = {
  TOP_UP: {
    label: 'Nạp tiền VNPAY',
    isCredit: true,
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  BOOKING_REFUND: {
    label: 'Hoàn tiền hủy phòng',
    isCredit: true,
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  BOOKING_PAYMENT: {
    label: 'Thanh toán phòng',
    isCredit: false,
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  ADJUSTMENT: {
    label: 'Điều chỉnh số dư',
    isCredit: true,
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

const TX_STATUS_META: Record<WalletTransactionStatus, { label: string; cls: string }> = {
  COMPLETED: { label: 'Thành công', cls: 'text-emerald-700 bg-emerald-50 border-emerald-200' },
  PENDING: { label: 'Đang chờ VNPAY', cls: 'text-amber-700 bg-amber-50 border-amber-200' },
  FAILED: { label: 'Thất bại', cls: 'text-rose-700 bg-rose-50 border-rose-200' },
};

export const GuestWalletCard: React.FC = () => {
  const [txPage, setTxPage] = useState(0);
  const [showHistory, setShowHistory] = useState(true);
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState<string>('500000');
  const [topUpError, setTopUpError] = useState('');
  const [isSubmittingTopUp, setIsSubmittingTopUp] = useState(false);

  const walletQuery = useQuery({
    queryKey: ['myWallet'],
    queryFn: () => walletApi.getMyWallet(),
    retry: false,
  });

  const txQuery = useQuery({
    queryKey: ['myWalletTransactions', txPage],
    queryFn: () => walletApi.getMyWalletTransactions({ page: txPage, size: 6 }),
    enabled: showHistory,
    retry: false,
  });

  const wallet = walletQuery.data?.data;
  const txPageData = txQuery.data?.data;
  const transactions = txPageData?.items ?? [];
  const totalPages = txPageData?.totalPages ?? 0;

  const handleRefresh = () => {
    walletQuery.refetch();
    txQuery.refetch();
  };

  const handleTopUpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(topUpAmount);
    if (!Number.isFinite(numericAmount) || numericAmount < 10000 || numericAmount > 50000000) {
      setTopUpError('Số tiền nạp vào Ví phải từ 10.000 ₫ đến 50.000.000 ₫.');
      return;
    }

    setIsSubmittingTopUp(true);
    setTopUpError('');
    try {
      const res = await walletApi.createTopUpVnPayUrl({ amount: numericAmount });
      if (res.success && res.data?.paymentUrl) {
        window.location.replace(res.data.paymentUrl);
      } else {
        setTopUpError(res.message || 'Không tạo được liên kết nạp tiền VNPAY.');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setTopUpError(msg || 'Không thể kết nối cổng nạp tiền VNPAY lúc này.');
    } finally {
      setIsSubmittingTopUp(false);
    }
  };

  return (
    <section className="bg-white rounded-3xl border border-slate-200/90 shadow-xs overflow-hidden">
      {/* Banner số dư chính */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-6 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-300 flex items-center justify-center shrink-0">
              <Wallet className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300 block">
                Ví Resort · Số dư tài khoản
              </span>
              <p className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums mt-0.5">
                {walletQuery.isLoading ? '...' : formatCurrency(wallet?.balance ?? 0)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleRefresh}
              isLoading={walletQuery.isRefetching || txQuery.isRefetching}
              title="Cập nhật số dư Ví"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setTopUpError('');
                setIsTopUpOpen(true);
              }}
              className="font-bold text-xs shadow-md"
            >
              <PlusCircle className="w-4 h-4 mr-1.5" /> Nạp tiền qua VNPAY
            </Button>
          </div>
        </div>

        {/* 3 chỉ số dòng tiền ví */}
        <div className="grid grid-cols-3 gap-3 pt-4 border-t border-white/10 text-xs">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
            <span className="text-slate-300 flex items-center gap-1 text-[11px]">
              <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" /> Tổng đã nạp
            </span>
            <strong className="block text-sm font-bold text-white tabular-nums mt-1">
              {formatCurrency(wallet?.totalTopUp ?? 0)}
            </strong>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
            <span className="text-slate-300 flex items-center gap-1 text-[11px]">
              <RotateCcw className="w-3.5 h-3.5 text-sky-400" /> Hoàn tiền hủy đơn
            </span>
            <strong className="block text-sm font-bold text-sky-200 tabular-nums mt-1">
              {formatCurrency(wallet?.totalRefunded ?? 0)}
            </strong>
          </div>
          <div className="rounded-2xl bg-white/5 border border-white/10 p-3">
            <span className="text-slate-300 flex items-center gap-1 text-[11px]">
              <ArrowUpRight className="w-3.5 h-3.5 text-amber-300" /> Đã thanh toán
            </span>
            <strong className="block text-sm font-bold text-amber-200 tabular-nums mt-1">
              {formatCurrency(wallet?.totalSpent ?? 0)}
            </strong>
          </div>
        </div>

        <p className="text-[11px] text-slate-300 flex items-start gap-2 bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            Hủy trước giờ nhận phòng ít nhất 30 phút được hoàn đủ số tiền đã trả vào Ví Resort. Hủy muộn hơn, resort giữ 30% giá một đêm của các phòng trong đơn và hoàn phần còn lại. Khách không đến trước hạn nhận phòng sẽ không được hoàn tiền.
          </span>
        </p>
      </div>

      {/* Lịch sử giao dịch Ví */}
      <div className="p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-500" />
            Lịch Sử Giao Dịch Ví
          </h3>
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className="text-xs font-bold text-blue-700 hover:underline"
          >
            {showHistory ? 'Thu gọn' : 'Xem lịch sử'}
          </button>
        </div>

        {showHistory && (
          <>
            {txQuery.isLoading ? (
              <LoadingSpinner text="Đang tải lịch sử giao dịch Ví..." />
            ) : transactions.length === 0 ? (
              <div className="p-6 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                Chưa có giao dịch nào trong Ví Resort. Bạn có thể nạp tiền qua VNPAY hoặc nhận tiền hoàn cọc tự động khi hủy phòng.
              </div>
            ) : (
              <div className="space-y-2.5">
                {transactions.map((tx) => {
                  const meta = TX_TYPE_META[tx.type] ?? TX_TYPE_META.ADJUSTMENT;
                  const statusMeta = TX_STATUS_META[tx.status] ?? TX_STATUS_META.COMPLETED;
                  const sign = meta.isCredit ? '+' : '-';

                  return (
                    <div
                      key={tx.id}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${statusMeta.cls}`}
                          >
                            {statusMeta.label}
                          </span>
                          {tx.referenceCode && (
                            <span className="font-mono text-[11px] font-semibold text-slate-500">
                              #{tx.referenceCode}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-slate-800 break-words">
                          {tx.description || meta.label}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {tx.createdAt ? formatDateTime(tx.createdAt) : '—'}
                          {' · '}
                          Mã GD: <span className="font-mono">{tx.transactionCode}</span>
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p
                          className={`text-sm font-black tabular-nums ${
                            tx.status === 'FAILED'
                              ? 'text-slate-400 line-through'
                              : meta.isCredit
                                ? 'text-emerald-700'
                                : 'text-rose-700'
                          }`}
                        >
                          {sign}
                          {formatCurrency(tx.amount)}
                        </p>
                        {tx.status === 'COMPLETED' && (
                          <p className="text-[11px] text-slate-500 tabular-nums mt-0.5">
                            Số dư: {formatCurrency(tx.balanceAfter)}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 text-xs text-slate-600">
                    <span>
                      Trang {txPage + 1} / {totalPages}
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={txPage <= 0}
                        onClick={() => setTxPage((p) => Math.max(0, p - 1))}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={txPage + 1 >= totalPages}
                        onClick={() => setTxPage((p) => p + 1)}
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal Nạp tiền Ví qua VNPAY */}
      <Modal
        isOpen={isTopUpOpen}
        onClose={() => {
          if (!isSubmittingTopUp) setIsTopUpOpen(false);
        }}
        title="Nạp Tiền Vào Ví Resort"
        maxWidth="md"
      >
        <form onSubmit={handleTopUpSubmit} className="space-y-4">
          <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 flex items-center justify-between">
            <span className="font-semibold">Số dư hiện tại:</span>
            <strong className="text-base font-black tabular-nums">
              {formatCurrency(wallet?.balance ?? 0)}
            </strong>
          </div>

          {topUpError && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{topUpError}</span>
            </div>
          )}

          <div>
            <span className="block text-xs font-bold text-slate-700 mb-2">
              Chọn nhanh mệnh giá nạp:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {TOPUP_PRESETS.map((preset) => {
                const active = Number(topUpAmount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setTopUpAmount(String(preset));
                      setTopUpError('');
                    }}
                    className={`px-3 py-2.5 rounded-xl border text-xs font-bold tabular-nums transition-all ${
                      active
                        ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {formatCurrency(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="wallet-topup-amount"
              className="block text-xs font-bold text-slate-700 mb-1.5"
            >
              Hoặc nhập số tiền muốn nạp (VND) <span className="text-rose-500">*</span>
            </label>
            <input
              id="wallet-topup-amount"
              type="number"
              min={10000}
              max={50000000}
              step={10000}
              value={topUpAmount}
              onChange={(e) => {
                setTopUpAmount(e.target.value);
                if (topUpError) setTopUpError('');
              }}
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
              disabled={isSubmittingTopUp}
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Hạn mức nạp mỗi giao dịch: 10.000 ₫ – 50.000.000 ₫ qua cổng thanh toán VNPAY.
            </p>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-slate-100">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsTopUpOpen(false)}
              disabled={isSubmittingTopUp}
            >
              Hủy
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmittingTopUp}>
              <CreditCard className="w-4 h-4 mr-1.5" /> Tiếp tục qua VNPAY
            </Button>
          </div>
        </form>
      </Modal>
    </section>
  );
};
