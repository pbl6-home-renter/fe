import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import type { UseFormReturn } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { MoneyInput } from '@/components/ui/money-input';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import type { RatePolicyFormData } from '../forms/rate-policy.schema';
import { RATE_TYPES } from '../constants/billing.constants';
import { getAllowedRateKinds, getDefaultRateKind, getExpectedBillingUnit } from '../utils/rate-item-rules';

interface RateItemFormFieldProps {
  index: number;
  form: UseFormReturn<RatePolicyFormData>;
  onRemove: () => void;
  canRemove: boolean;
}

export const RateItemFormField = ({ index, form, onRemove, canRemove }: RateItemFormFieldProps) => {
  const { t } = useTranslation('billing');
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const allRates = watch('rates') ?? [];
  const currentType = watch(`rates.${index}.type`);
  const currentKind = watch(`rates.${index}.rateKind`);
  const currentSteps = watch(`rates.${index}.steps`);
  const unitPrice = watch(`rates.${index}.unitPrice`);

  const usedOtherTypes = new Set(allRates.filter((_, itemIndex) => itemIndex !== index).map((item) => item.type));
  const hasExistingSteps = Array.isArray(currentSteps) && currentSteps.length > 0;
  const expectedUnit = getExpectedBillingUnit(currentType, currentKind);

  const typeOptions = RATE_TYPES.map((type) => ({
    value: type,
    label: t(`rateTypes.${type}`),
    disabled: usedOtherTypes.has(type),
  }));

  const allowedKinds = getAllowedRateKinds(currentType).filter(
    (kind) => kind !== 'tiered' || currentKind === 'tiered' || hasExistingSteps,
  );
  const kindOptions = allowedKinds.map((kind) => ({
    value: kind,
    label: t(`rateKinds.${kind}`),
  }));

  const isTiered = currentKind === 'tiered';
  const itemError = errors.rates?.[index];

  return (
    <div className="p-4 rounded-xl border border-rentify-divider bg-canvas-base flex flex-col gap-3">
      <div className="flex items-center justify-between pb-2 border-b border-rentify-divider/50">
        <span className="text-xs font-bold text-rentify-text-primary">
          {t('dialog.serviceIndex', { index: index + 1 })}
        </span>
        {canRemove && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onRemove}
            className="text-rentify-error hover:bg-rentify-error/10 h-7 px-2 text-xs"
          >
            <Trash2 className="w-3.5 h-3.5 mr-1" />
            {t('dialog.removeService')}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <SelectDropdown
          label={t('dialog.typeLabel')}
          options={typeOptions}
          value={currentType}
          onSelectOption={(opt) => {
            const nextType = opt.value as RatePolicyFormData['rates'][number]['type'];
            const nextAllowedKinds = getAllowedRateKinds(nextType);
            const nextKind =
              nextAllowedKinds.includes(currentKind) && (currentKind !== 'tiered' || hasExistingSteps)
                ? currentKind
                : getDefaultRateKind(nextType);
            setValue(`rates.${index}.type`, nextType, { shouldValidate: true });
            setValue(`rates.${index}.rateKind`, nextKind, { shouldValidate: true });
            setValue(`rates.${index}.billingUnit`, getExpectedBillingUnit(nextType, nextKind), {
              shouldValidate: true,
            });
          }}
        />

        <Input
          label={t('dialog.nameLabel')}
          placeholder={t('dialog.namePlaceholder')}
          {...register(`rates.${index}.name`)}
          error={itemError?.name?.message ? t('dialog.nameRequired') : undefined}
        />

        <SelectDropdown
          label={t('dialog.kindLabel')}
          options={kindOptions}
          value={currentKind}
          onSelectOption={(opt) => {
            const nextKind = opt.value as RatePolicyFormData['rates'][number]['rateKind'];
            setValue(`rates.${index}.rateKind`, nextKind, { shouldValidate: true });
            setValue(`rates.${index}.billingUnit`, getExpectedBillingUnit(currentType, nextKind), {
              shouldValidate: true,
            });
          }}
        />

        <Input label={t('dialog.unitLabel')} value={t(`billingUnits.${expectedUnit}`)} readOnly disabled />
      </div>

      {!isTiered ? (
        <div className="max-w-xs">
          <MoneyInput
            label={t('dialog.priceLabel')}
            placeholder="3.800"
            value={unitPrice !== null && unitPrice !== undefined && unitPrice !== '' ? Number(unitPrice) : null}
            onChangeValue={(val) =>
              setValue(`rates.${index}.unitPrice`, val === null ? '' : String(val), { shouldValidate: true })
            }
            error={itemError?.unitPrice?.message ? t('dialog.priceInvalid') : undefined}
          />
        </div>
      ) : (
        <div className="p-3 bg-rentify-surface rounded-lg border border-rentify-divider/60 text-xs text-rentify-text-secondary">
          {t('dialog.tieredNotice')}
        </div>
      )}
    </div>
  );
};
