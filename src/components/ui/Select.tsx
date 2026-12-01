import React, { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../../utils/classNames';

export interface SelectOption<T = string | number> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options?: SelectOption[];
  required?: boolean;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, required, className = '', children, id, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const descriptionId = error || helperText ? `${selectId}-description` : undefined;

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={selectId} className="block text-sm font-medium text-slate-700 mb-1.5">
            {label}
            {required && <span className="text-rose-500 ml-1 font-bold">*</span>}
          </label>
        )}

        <div className="relative flex items-center">
          <select
            id={selectId}
            ref={ref}
            required={required}
            className={cn(
              'min-h-12 disabled:bg-slate-100 disabled:text-slate-500 disabled:cursor-not-allowed w-full appearance-none px-3.5 py-2.5 pr-10 border rounded-sm text-slate-900 bg-white text-sm transition-colors cursor-pointer',
              'focus:border-brand-600',
              error
                ? 'border-rose-400 bg-rose-50/20 focus:ring-rose-500/20 focus:border-rose-500 text-rose-900'
                : 'border-slate-300 hover:border-slate-400',
              className
            )}
            {...props}
            aria-invalid={error ? true : props['aria-invalid']}
            aria-describedby={[props['aria-describedby'], descriptionId].filter(Boolean).join(' ') || undefined}
          >
            {options
              ? options.map((opt) => (
                  <option key={String(opt.value)} value={opt.value} disabled={opt.disabled}>
                    {opt.label}
                  </option>
                ))
              : children}
          </select>

          <div className="absolute right-3.5 pointer-events-none text-slate-400 flex items-center">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>

        {error && <p id={descriptionId} className="mt-1.5 text-xs text-rose-700 font-medium">{error}</p>}
        {!error && helperText && <p id={descriptionId} className="mt-1.5 text-xs text-slate-500">{helperText}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
