import { z } from 'zod';
import { RATE_PRICE_REGEX } from '../constants/billing.constants';
import { areRateStepsValid, getAllowedRateKinds, getExpectedBillingUnit } from '../utils/rate-item-rules';

export const rateStepSchema = z.object({
  from: z.number().int().min(0),
  to: z.number().int().min(0).nullable(),
  price: z.string().trim().regex(RATE_PRICE_REGEX),
});

export const rateItemSchema = z
  .object({
    type: z.enum(['electricity', 'water', 'wifi', 'cleaning', 'parking', 'maintenance', 'other']),
    name: z.string().trim().min(1).max(100),
    rateKind: z.enum(['flat', 'tiered', 'fixed_per_period', 'per_head', 'per_area_m2', 'per_vehicle']),
    unitPrice: z.string().optional().nullable(),
    steps: z.array(rateStepSchema).optional().nullable(),
    billingUnit: z.enum(['kwh', 'm3', 'room', 'person', 'm2', 'vehicle', 'day', 'occurrence']),
  })
  .superRefine((item, ctx) => {
    if (!getAllowedRateKinds(item.type).includes(item.rateKind)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'invalidRateKind',
        path: ['rateKind'],
      });
    }

    if (item.billingUnit !== getExpectedBillingUnit(item.type, item.rateKind)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'invalidBillingUnit',
        path: ['billingUnit'],
      });
    }

    if (item.rateKind === 'tiered') {
      if (!areRateStepsValid(item.steps)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'invalidRateItemConfig',
          path: ['unitPrice'],
        });
      }
      return;
    }

    const trimmedPrice = item.unitPrice?.trim() ?? '';
    if (!RATE_PRICE_REGEX.test(trimmedPrice)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'invalidRateItemConfig',
        path: ['unitPrice'],
      });
    }
  });

export const ratePolicyFormSchema = z
  .object({
    rates: z.array(rateItemSchema).min(1),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>();
    data.rates.forEach((item, index) => {
      if (seen.has(item.type)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'duplicateRateType',
          path: ['rates', index, 'type'],
        });
      }
      seen.add(item.type);
    });
  });

export type RateItemFormData = z.infer<typeof rateItemSchema>;
export type RatePolicyFormData = z.infer<typeof ratePolicyFormSchema>;
