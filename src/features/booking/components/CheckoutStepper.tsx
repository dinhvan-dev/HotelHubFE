import { Check } from 'lucide-react';

const labels = ['Đặt phòng', 'Thanh toán', 'Xác nhận'];

export function CheckoutStepper({ current, complete = false }: { current: 1 | 2 | 3; complete?: boolean }) {
  return (
    <nav className="checkout-steps" aria-label="Tiến độ đặt phòng">
      <ol>
        {labels.map((label, index) => {
          const step = index + 1;
          const done = step < current || (step === current && complete);
          return (
            <li key={label} aria-current={step === current ? 'step' : undefined} data-done={done}>
              <span aria-hidden="true">{done ? <Check size={18} /> : step}</span>
              <span>{label}{done && <span className="sr-only"> (đã hoàn tất)</span>}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
