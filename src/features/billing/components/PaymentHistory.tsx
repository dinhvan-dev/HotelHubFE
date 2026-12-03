import { useState } from 'react';
import type { BillSummaryResponse } from '../types/invoice.types';
import {
  PAYMENT_METHOD_SHORT_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
  type PaymentMethodType,
  type PaymentStatusType,
  type PaymentTypeValue,
} from '../constants/billingConstants';
import { Select } from '../../../components/ui/Select';
import { Button } from '../../../components/ui/Button';
import { formatCurrency } from '../../../utils/formatCurrency';

export function PaymentHistory({ bill }: { bill: BillSummaryResponse }) {
  const [method, setMethod] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const payments = bill.payments.filter(
    (payment) =>
      (method === 'ALL' || payment.paymentMethod === method) &&
      (status === 'ALL' || payment.paymentStatus === status)
  );

  const methodLabel = (value: string) =>
    PAYMENT_METHOD_SHORT_LABELS[value as PaymentMethodType] ?? value;
  const statusLabel = (value: string) =>
    PAYMENT_STATUS_LABELS[value as PaymentStatusType] ?? value;
  const typeLabel = (value: string) =>
    PAYMENT_TYPE_LABELS[value as PaymentTypeValue] ?? value;

  function exportCsv() {
    const cell = (value: unknown) =>
      `"${String(value ?? '').replace(/^[-=+@]/, "'$&").replaceAll('"', '""')}"`;
    const rows = [
      ['Booking', 'Mã giao dịch', 'Loại', 'Phương thức', 'Trạng thái', 'Số tiền'],
      ...payments.map((payment) => [
        bill.bookingCode,
        payment.paymentCode || payment.paymentId || payment.id,
        typeLabel(payment.paymentType),
        methodLabel(payment.paymentMethod),
        statusLabel(payment.paymentStatus),
        payment.amount,
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(['\uFEFF', rows.map((row) => row.map(cell).join(',')).join('\r\n')], {
        type: 'text/csv;charset=utf-8;',
      })
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'giao-dich-booking.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 print:hidden">
      <div className="flex flex-wrap justify-between gap-3">
        <div>
          <h2 className="font-semibold text-lg">Lịch sử giao dịch · {bill.bookingCode}</h2>
          <p className="text-sm text-slate-500">Các giao dịch thuộc bảng kê đang chọn.</p>
        </div>
        <Button variant="secondary" onClick={exportCsv} disabled={!payments.length}>
          Xuất CSV
        </Button>
      </div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Select
          id="payment-method-filter"
          label="Phương thức"
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          options={[
            { value: 'ALL', label: 'Tất cả phương thức' },
            ...[...new Set(bill.payments.map((item) => item.paymentMethod))].map((value) => ({
              value,
              label: methodLabel(value),
            })),
          ]}
        />
        <Select
          id="payment-status-filter"
          label="Trạng thái"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { value: 'ALL', label: 'Tất cả trạng thái' },
            ...[...new Set(bill.payments.map((item) => item.paymentStatus))].map((value) => ({
              value,
              label: statusLabel(value),
            })),
          ]}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50 text-left">
              <th className="p-3">Giao dịch</th>
              <th className="p-3">Phương thức</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3 text-right">Số tiền</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment, index) => (
              <tr key={payment.paymentId || payment.id || index} className="border-t border-slate-100">
                <td className="p-3">
                  <p className="font-mono text-xs font-semibold text-slate-800">
                    {payment.paymentCode || 'Chưa có mã'}
                  </p>
                  <p className="text-xs text-slate-500">{typeLabel(payment.paymentType)}</p>
                </td>
                <td className="p-3">{methodLabel(payment.paymentMethod)}</td>
                <td className="p-3">{statusLabel(payment.paymentStatus)}</td>
                <td
                  className={`p-3 text-right font-semibold tabular-nums ${
                    payment.paymentType === 'REFUND' ? 'text-rose-700' : 'text-slate-900'
                  }`}
                >
                  {payment.paymentType === 'REFUND' ? '-' : ''}
                  {formatCurrency(payment.amount)}
                </td>
              </tr>
            ))}
            {!payments.length && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-500">
                  Không có giao dịch phù hợp.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
