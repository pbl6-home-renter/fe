import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { Check, Minus } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label?: ReactNode;
  helperText?: string;
  indeterminate?: boolean;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    { label, helperText, indeterminate = false, className, id, disabled, checked, defaultChecked, onChange, ...props },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    return (
      <label
        htmlFor={inputId}
        className={cn(
          'inline-flex items-start gap-2.5 select-none text-left cursor-pointer group',
          disabled && 'cursor-not-allowed opacity-60',
        )}
      >
        <div className="relative flex items-center justify-center shrink-0 mt-0.5">
          <input
            id={inputId}
            ref={ref}
            type="checkbox"
            checked={checked}
            defaultChecked={defaultChecked}
            disabled={disabled}
            onChange={onChange}
            className={cn(
              'peer appearance-none w-[18px] h-[18px] rounded-xs border border-rentify-divider',
              'bg-rentify-surface transition-[background-color,border-color,box-shadow] duration-150 motion-reduce:transition-none',
              'checked:bg-rentify-primary checked:border-rentify-primary',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary/30 focus-visible:ring-offset-1',
              'group-hover:border-rentify-primary/60',
              indeterminate && 'border-rentify-primary bg-rentify-primary',
              disabled &&
                'border-rentify-outline-variant checked:bg-rentify-neutral group-hover:border-rentify-outline-variant',
              className,
            )}
            {...props}
          />

          {/* Checked Tick Icon */}
          <Check
            className={cn(
              'w-3.5 h-3.5 text-rentify-on-primary pointer-events-none absolute transition-opacity duration-150 stroke-[3]',
              indeterminate ? 'opacity-0' : 'opacity-0 peer-checked:opacity-100',
            )}
            aria-hidden="true"
          />

          {/* Indeterminate Minus Icon */}
          {indeterminate && (
            <Minus
              className="w-3.5 h-3.5 text-rentify-on-primary pointer-events-none absolute opacity-100 stroke-[3]"
              aria-hidden="true"
            />
          )}
        </div>

        {(label || helperText) && (
          <div className="flex flex-col">
            {label && <span className="text-sm font-medium text-rentify-text-primary leading-tight">{label}</span>}
            {helperText && <span className="text-xs text-rentify-text-secondary mt-0.5">{helperText}</span>}
          </div>
        )}
      </label>
    );
  },
);

Checkbox.displayName = 'Checkbox';
