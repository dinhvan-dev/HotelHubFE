import { useState } from 'react';
import { billingApi } from '../services/billingApi';
import type { BillSummaryResponse } from '../types/invoice.types';
import type { PaymentMethodType } from '../constants/billingConstants';
import { usePermission } from '../../../hooks/usePermission';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { ExtraChargesForm } from '../../frontoffice/components/ExtraChargesForm';

export function BillingOperations({ bill, onRefresh }: { bill: BillSummaryResponse; onRefresh: () => void }) {
  const { can } = usePermission();
  const [action, setAction] = useState<'deposit' | 'refund' | 'charge' | null>(null);
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethodType>('WALLET');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function open(value: typeof action) {
    setError('');
    setNotice('');
    setSelectedMethod(value === 'refund' ? 'WALLET' : 'CASH');
    setAction(value);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get('amount'));
    const reason = String(form.get('reason') || '').trim();
    if (!Number.isFinite(amount) || amount < 1000 || (action === 'refund' && !reason)) {
      setError('Nhập số tiền tối thiểu 1.000đ và lý do hoàn tiền nếu có.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const result = action === 'refund'
        ? await billingApi.createRefund({
            bookingCode: bill.bookingCode,
            refundAmount: amount,
            paymentMethod: selectedMethod,
            reason,
          })
        : await billingApi.createDeposit({
            bookingCode: bill.bookingCode,
            amount,
            paymentMethod: selectedMethod,
          });
      if (!result.success) throw new Error(result.message);
      setAction(null);
      setNotice(
        action === 'refund'
          ? selectedMethod === 'WALLET'
            ? 'Đã hoàn tiền tức thì vào Ví HotelHub của khách hàng.'
            : 'Đã ghi nhận phiếu hoàn tiền mặt tại quầy.'
          : selectedMethod === 'WALLET'
            ? 'Đã khấu trừ tiền cọc từ Ví HotelHub của khách hàng.'
            : 'Đã ghi nhận thu cọc tiền mặt tại quầy.'
      );
      onRefresh();
    } catch (failure) {
      const msg = (failure as { response?: { data?: { message?: string } } })?.response?.data?.message;
      setError(msg || (failure instanceof Error ? failure.message : 'Không thể ghi nhận giao dịch.'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3 print:hidden">
      <div className="flex flex-wrap gap-3">
        {can('bookings') && ['PENDING', 'CONFIRMED'].includes(bill.bookingStatus) && (
          <Button variant="secondary" onClick={() => open('deposit')}>Thu tiền cọc</Button>
        )}
        {can('refund') && (
          <Button variant="outline" onClick={() => open('refund')}>Hoàn tiền</Button>
        )}
        {can('addCharge') && (
          <Button variant="secondary" onClick={() => open('charge')}>Thêm phụ thu</Button>
        )}
      </div>
      {notice && <p role="status" className="text-sm font-medium text-emerald-800">{notice}</p>}
      <Modal
        isOpen={action !== null}
        onClose={() => { if (!busy) setAction(null); }}
        title={`${action === 'refund' ? 'Hoàn tiền cho khách' : action === 'deposit' ? 'Thu tiền cọc' : 'Thêm phụ thu'} · ${bill.bookingCode}`}
      >
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700 mb-3">{error}</p>}
        {action === 'charge' ? (
          <ExtraChargesForm
            bookingCode={bill.bookingCode}
            onCancel={() => setAction(null)}
            onSubmit={async (payload) => {
              setBusy(true);
              setError('');
              try {
                const result = await billingApi.addCharge(payload);
                if (!result.success) throw new Error(result.message);
                setAction(null);
                setNotice('Đã thêm phụ thu.');
                onRefresh();
              } catch (failure) {
                setError(failure instanceof Error ? failure.message : 'Không thể thêm phụ thu.');
              } finally {
                setBusy(false);
              }
            }}
          />
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-700">
                {action === 'refund' ? 'Phương thức hoàn tiền' : 'Phương thức thu cọc'}
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setSelectedMethod('WALLET')}
                  className={`p-3 rounded-xl border text-left text-xs transition-all ${
                    selectedMethod === 'WALLET'
                      ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="block font-bold">Ví HotelHub</span>
                  <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                    {action === 'refund' ? 'Cộng số dư tức thì vào Ví khách' : 'Trừ số dư từ Ví của khách'}
                  </span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => setSelectedMethod('CASH')}
                  className={`p-3 rounded-xl border text-left text-xs transition-all ${
                    selectedMethod === 'CASH'
                      ? 'border-blue-600 bg-blue-50 text-blue-900 font-bold'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span className="block font-bold">Tiền mặt tại quầy</span>
                  <span className="block text-[11px] font-normal text-slate-500 mt-0.5">
                    {action === 'refund' ? 'Chi tiền mặt từ két thu ngân' : 'Nhận tiền mặt trực tiếp'}
                  </span>
                </button>
              </div>
            </div>

            <Input
              id="billing-action-amount"
              name="amount"
              label="Số tiền (VND)"
              type="number"
              min={1000}
              step={1}
              required
              disabled={busy}
            />
            {action === 'refund' && (
              <Input
                id="refund-reason"
                name="reason"
                label="Lý do hoàn tiền"
                required
                maxLength={500}
                disabled={busy}
              />
            )}
            <Button type="submit" isLoading={busy}>
              Xác nhận ghi nhận
            </Button>
          </form>
        )}
      </Modal>
    </div>
  );
}
