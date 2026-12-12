import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useFieldArray, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { RATE_TYPES } from '../constants/billing.constants';
import { ratePolicyFormSchema, type RatePolicyFormData } from '../forms/rate-policy.schema';
import type { RatePolicyDto, RatePolicyScope, RateType } from '../types/billing.dto';
import { getDefaultRateKind, getExpectedBillingUnit } from '../utils/rate-item-rules';
import { useBatchBuildingRatePoliciesMutation } from './use-batch-building-rate-policies-mutation';
import { useCreateRatePolicyMutation } from './use-create-rate-policy-mutation';
import { useUpdateRatePolicyMutation } from './use-update-rate-policy-mutation';

const ADD_SERVICE_TYPE_ORDER: readonly RateType[] = [
  'other',
  'cleaning',
  'parking',
  'maintenance',
  'wifi',
  'electricity',
  'water',
] as const;

export interface UseRatePolicyFormOptions {
  scope: RatePolicyScope;
  buildingId?: string;
  roomId?: string;
  existingPolicy?: RatePolicyDto | null;
  isOpen?: boolean;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export const useRatePolicyForm = ({
  scope,
  buildingId,
  roomId,
  existingPolicy,
  isOpen = true,
  onSuccess,
  onCancel,
}: UseRatePolicyFormOptions) => {
  const { t } = useTranslation('billing');
  const defaultRates = useMemo(
    () => [
      {
        type: 'electricity' as const,
        name: t('rateTypes.electricity'),
        rateKind: 'flat' as const,
        unitPrice: '3800',
        steps: null,
        billingUnit: 'kwh' as const,
      },
      {
        type: 'water' as const,
        name: t('rateTypes.water'),
        rateKind: 'per_head' as const,
        unitPrice: '100000',
        steps: null,
        billingUnit: 'person' as const,
      },
      {
        type: 'wifi' as const,
        name: t('rateTypes.wifi'),
        rateKind: 'fixed_per_period' as const,
        unitPrice: '100000',
        steps: null,
        billingUnit: 'room' as const,
      },
    ],
    [t],
  );
  const createMutation = useCreateRatePolicyMutation();
  const updateMutation = useUpdateRatePolicyMutation();
  const batchMutation = useBatchBuildingRatePoliciesMutation();
  const prevOpenRef = useRef(false);

  const form = useForm<RatePolicyFormData>({
    resolver: zodResolver(ratePolicyFormSchema),
    defaultValues: {
      rates: existingPolicy?.rates?.length ? existingPolicy.rates : defaultRates,
    },
    mode: 'onTouched',
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'rates',
  });

  useEffect(() => {
    const wasJustOpened = isOpen && !prevOpenRef.current;
    prevOpenRef.current = isOpen;

    if (wasJustOpened) {
      form.reset({
        rates: existingPolicy?.rates?.length
          ? existingPolicy.rates.map((r) => ({
              type: r.type,
              name: r.name,
              rateKind: r.rateKind,
              unitPrice: r.unitPrice ?? '',
              steps: r.steps ?? null,
              billingUnit: getExpectedBillingUnit(r.type, r.rateKind),
            }))
          : defaultRates,
      });
    }
  }, [isOpen, existingPolicy, defaultRates, form]);

  const canAddService = fields.length < RATE_TYPES.length;

  const handleAddService = () => {
    const usedTypes = new Set(form.getValues('rates').map((item) => item.type));
    const nextType = ADD_SERVICE_TYPE_ORDER.find((type) => !usedTypes.has(type));
    if (!nextType) return;

    const defaultKind = getDefaultRateKind(nextType);
    append({
      type: nextType,
      name: '',
      rateKind: defaultKind,
      unitPrice: '50000',
      steps: null,
      billingUnit: getExpectedBillingUnit(nextType, defaultKind),
    });
  };

  const onSubmit = form.handleSubmit((values) => {
    const cleanRates = values.rates.map((item) => ({
      type: item.type,
      name: item.name.trim(),
      rateKind: item.rateKind,
      unitPrice: item.rateKind === 'tiered' ? null : (item.unitPrice?.trim() ?? '0'),
      steps:
        item.rateKind === 'tiered'
          ? (item.steps?.map((step) => ({
              from: step.from,
              to: step.to,
              price: step.price.trim(),
            })) ?? null)
          : null,
      billingUnit: getExpectedBillingUnit(item.type, item.rateKind),
    }));

    if (existingPolicy?.id) {
      updateMutation.mutate(
        {
          ratePolicyId: existingPolicy.id,
          payload: { rates: cleanRates, isActive: true },
        },
        { onSuccess },
      );
      return;
    }

    if (scope === 'building' && buildingId) {
      batchMutation.mutate(
        {
          buildingId,
          payload: { rates: cleanRates },
        },
        { onSuccess },
      );
      return;
    }

    createMutation.mutate(
      {
        scope,
        ...(scope === 'room' ? { roomId } : { buildingId }),
        rates: cleanRates,
      },
      { onSuccess },
    );
  });

  const isSubmitting = createMutation.isPending || updateMutation.isPending || batchMutation.isPending;

  return {
    form,
    fields,
    remove,
    canAddService,
    handleAddService,
    onSubmit,
    onCancel,
    isSubmitting,
  };
};
