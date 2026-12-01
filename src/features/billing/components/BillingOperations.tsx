import { useState } from 'react';
import { billingApi } from '../services/billingApi';
import type { BillSummaryResponse } from '../types/invoice.types';
import { usePermission } from '../../../hooks/usePermission';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { Modal } from '../../../components/ui/Modal';
import { ExtraChargesForm } from '../../frontoffice/components/ExtraChargesForm';

export function BillingOperations({ bill, onRefresh }: { bill: BillSummaryResponse; onRefresh: () => void }) {
  const { can } = usePermission();
  const [action, setAction] = useState<'deposit' | 'refund' | 'charge' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  function open(value: typeof action) { setError(''); setNotice(''); setAction(value); }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (busy) return;
    const form = new FormData(event.currentTarget);
    const amount = Number(form.get('amount'));
    const reason = String(form.get('reason') || '').trim();
    if (!Number.isFinite(amount) || amount < 1000 || (action === 'refund' && !reason)) { setError('Nhập số tiền tối thiểu 1.000đ và lý do hoàn tiền nếu có.'); return; }
    setBusy(true); setError('');
    try {
      const result = action === 'refund'
        ? await billingApi.createRefund({ bookingCode: bill.bookingCode, refundAmount: amount, paymentMethod: 'CASH', reason })
        : await billingApi.createDeposit({ bookingCode: bill.bookingCode, amount, paymentMethod: 'CASH' });
      if (!result.success) throw new Error(result.message);
      setAction(null); setNotice('Đã ghi nhận giao dịch.'); onRefresh();
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Không thể ghi nhận giao dịch.'); }
    finally { setBusy(false); }
  }
  return <div className="space-y-3 print:hidden"><div className="flex flex-wrap gap-3">
    {can('bookings') && ['PENDING', 'CONFIRMED'].includes(bill.bookingStatus) && <Button variant="secondary" onClick={() => open('deposit')}>Thu cọc tiền mặt</Button>}
    {can('refund') && <Button variant="outline" onClick={() => open('refund')}>Hoàn tiền</Button>}
    {can('addCharge') && <Button variant="secondary" onClick={() => open('charge')}>Thêm phụ thu</Button>}
  </div>{notice && <p role="status" className="text-emerald-800">{notice}</p>}
    <Modal isOpen={action !== null} onClose={() => { if (!busy) setAction(null); }} title={`${action === 'refund' ? 'Hoàn tiền mặt' : action === 'deposit' ? 'Thu cọc tiền mặt' : 'Thêm phụ thu'} · ${bill.bookingCode}`}>
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-rose-700 mb-3">{error}</p>}
      {action === 'charge' ? <ExtraChargesForm bookingCode={bill.bookingCode} onCancel={() => setAction(null)} onSubmit={async payload => {
        setBusy(true); setError('');
        try { const result = await billingApi.addCharge(payload); if (!result.success) throw new Error(result.message); setAction(null); setNotice('Đã thêm phụ thu.'); onRefresh(); }
        catch (failure) { setError(failure instanceof Error ? failure.message : 'Không thể thêm phụ thu.'); }
        finally { setBusy(false); }
      }} /> : <form onSubmit={submit} className="space-y-4"><p>Xác nhận {action === 'refund' ? 'chi hoàn tiền' : 'nhận tiền cọc'} bằng tiền mặt cho booking này.</p><Input id="billing-action-amount" name="amount" label="Số tiền (VND)" type="number" min={1000} step={1} required disabled={busy} />{action === 'refund' && <Input id="refund-reason" name="reason" label="Lý do hoàn tiền" required maxLength={500} disabled={busy} />}<Button type="submit" isLoading={busy}>Xác nhận ghi nhận</Button></form>}
    </Modal>
  </div>;
}
