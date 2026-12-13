import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Controller, type Control, type FieldPath, type FieldValues } from 'react-hook-form';
import { cn } from '@/lib/utils/cn';
import { NumberInput, type NumberInputProps } from './number-input';

export interface MoneyInputProps extends Omit<
  NumberInputProps,
  'value' | 'defaultValue' | 'onChangeValue' | 'formatVnd' | 'grouping' | 'unitSuffix'
> {
  value?: number | null;
  defaultValue?: number | null;
  onChangeValue?: (value: number | null) => void;
  perMonth?: boolean;
  allowNegative?: boolean;
}

export const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ value, defaultValue, onChangeValue, perMonth = false, allowNegative = false, min, className, ...props }, ref) => {
    const { t } = useTranslation('common');
    const resolvedMin = min ?? (allowNegative ? undefined : 0);

    return (
      <NumberInput
        {...props}
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        grouping
        allowNegative={allowNegative}
        min={resolvedMin}
        unitSuffix={perMonth ? t('currency.vndPerMonth') : t('currency.vnd')}
        className={cn(perMonth && 'pr-20', className)}
        onChangeValue={(next) => onChangeValue?.(next ?? null)}
      />
    );
  },
);

MoneyInput.displayName = 'MoneyInput';

export interface FormMoneyInputProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> extends Omit<MoneyInputProps, 'name' | 'value' | 'defaultValue' | 'onChangeValue' | 'error'> {
  control: Control<TFieldValues>;
  name: TName;
  error?: string;
  hideError?: boolean;
  translateError?: (message: string) => string;
}

export const FormMoneyInput = <TFieldValues extends FieldValues, TName extends FieldPath<TFieldValues>>({
  control,
  name,
  error,
  hideError = false,
  translateError,
  onBlur,
  ...props
}: FormMoneyInputProps<TFieldValues, TName>) => (
  <Controller
    control={control}
    name={name}
    render={({ field, fieldState }) => {
      const rawMessage = fieldState.error?.message;
      const resolvedError = hideError
        ? undefined
        : (error ?? (rawMessage ? (translateError ? translateError(rawMessage) : rawMessage) : undefined));

      return (
        <MoneyInput
          {...props}
          ref={field.ref}
          name={field.name}
          value={typeof field.value === 'number' && !Number.isNaN(field.value) ? field.value : null}
          onChangeValue={field.onChange}
          onBlur={(e) => {
            field.onBlur();
            onBlur?.(e);
          }}
          error={resolvedError}
        />
      );
    }}
  />
);
