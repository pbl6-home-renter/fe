import { useState, useEffect, forwardRef, type ChangeEvent, type FocusEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils/cn';
import { Input, type InputProps } from './input';

export interface NumberInputProps extends Omit<InputProps, 'type' | 'value' | 'defaultValue' | 'onChange'> {
  value?: number | null;
  defaultValue?: number | null;
  onChangeValue?: (value: number | undefined) => void;
  formatVnd?: boolean;
  unitSuffix?: string;
  grouping?: boolean;
  allowNegative?: boolean;
  min?: number;
  max?: number;
}

const formatDisplayNumber = (num: number, grouping: boolean): string => {
  if (!grouping) return String(num);
  return new Intl.NumberFormat('vi-VN').format(num);
};

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(
  (
    {
      value,
      defaultValue,
      onChangeValue,
      formatVnd = false,
      unitSuffix,
      grouping = true,
      allowNegative = false,
      min,
      max,
      maxLength,
      className,
      trailingIcon,
      onFocus,
      onBlur,
      ...props
    },
    ref,
  ) => {
    const { t } = useTranslation('common');
    const [displayValue, setDisplayValue] = useState<string>(() => {
      const initial = value ?? defaultValue;
      return initial !== undefined && initial !== null && !Number.isNaN(initial)
        ? formatDisplayNumber(initial, grouping)
        : '';
    });
    const [isFocused, setIsFocused] = useState(false);

    useEffect(() => {
      if (!isFocused && value !== undefined) {
        setDisplayValue(value !== null && !Number.isNaN(value) ? formatDisplayNumber(value, grouping) : '');
      }
    }, [value, isFocused, grouping]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
      const rawInput = e.target.value;
      const trimmed = rawInput.trim();
      const isNegative = allowNegative && trimmed.startsWith('-');
      let digits = rawInput.replace(/\D/g, '');

      if (!grouping && maxLength !== undefined) {
        digits = digits.slice(0, maxLength);
      }

      if (!digits) {
        if (isNegative) {
          setDisplayValue('-');
          onChangeValue?.(undefined);
          return;
        }
        setDisplayValue('');
        onChangeValue?.(undefined);
        return;
      }

      const parsed = parseInt(digits, 10);
      let numericVal = isNegative ? -parsed : parsed;

      if (!Number.isSafeInteger(numericVal)) {
        numericVal = isNegative ? -Number.MAX_SAFE_INTEGER : Number.MAX_SAFE_INTEGER;
      }
      if (max !== undefined && numericVal > max) {
        numericVal = max;
      }

      setDisplayValue(formatDisplayNumber(numericVal, grouping));
      onChangeValue?.(numericVal);
    };

    const handleFocus = (e: FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus?.(e);
    };

    const handleBlur = (e: FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);

      if (displayValue === '' || displayValue === '-') {
        setDisplayValue('');
        if (displayValue === '-') {
          onChangeValue?.(undefined);
        }
        onBlur?.(e);
        return;
      }

      const isNegative = allowNegative && displayValue.trim().startsWith('-');
      const digits = displayValue.replace(/\D/g, '');
      if (!digits) {
        setDisplayValue('');
        onBlur?.(e);
        return;
      }

      let numericVal = isNegative ? -parseInt(digits, 10) : parseInt(digits, 10);
      let didClamp = false;

      if (min !== undefined && numericVal < min) {
        numericVal = min;
        didClamp = true;
      }
      if (max !== undefined && numericVal > max) {
        numericVal = max;
        didClamp = true;
      }

      setDisplayValue(formatDisplayNumber(numericVal, grouping));
      if (didClamp) {
        onChangeValue?.(numericVal);
      }
      onBlur?.(e);
    };

    const suffix = unitSuffix || (formatVnd ? t('currency.vnd') : undefined);

    return (
      <Input
        {...props}
        ref={ref}
        type="text"
        inputMode={allowNegative ? 'text' : 'numeric'}
        maxLength={!grouping ? maxLength : undefined}
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className={cn('tabular-nums font-medium', className)}
        trailingIcon={
          suffix ? (
            <span className="text-xs font-semibold text-rentify-text-secondary select-none whitespace-nowrap">
              {suffix}
            </span>
          ) : (
            trailingIcon
          )
        }
      />
    );
  },
);

NumberInput.displayName = 'NumberInput';
