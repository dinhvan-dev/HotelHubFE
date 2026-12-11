import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  label: string;
  value: number;
  min?: number;
  max: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export function QuantityStepper({ label, value, min = 0, max, disabled, onChange }: QuantityStepperProps) {
  return (
    <div className="quantity-stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Giảm ${label}`} disabled={disabled || value <= min} onClick={() => onChange(value - 1)}><Minus size={17} /></button>
      <output aria-label={`Số ${label}`}>{value}</output>
      <button type="button" aria-label={`Tăng ${label}`} disabled={disabled || value >= max} onClick={() => onChange(value + 1)}><Plus size={17} /></button>
    </div>
  );
}
