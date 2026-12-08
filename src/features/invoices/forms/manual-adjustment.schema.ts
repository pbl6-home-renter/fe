import { z } from 'zod';

const SIGNED_VND_NON_ZERO_PATTERN = /^-?[1-9]\d*$/;
const REASON_MAX_LENGTH = 500;

export const manualAdjustmentSchema = z.object({
  delta: z
    .string()
    .trim()
    .min(1, 'validations.adjustmentDeltaRequired')
    .regex(SIGNED_VND_NON_ZERO_PATTERN, 'validations.adjustmentDeltaInvalid'),
  reason: z
    .string()
    .trim()
    .min(1, 'validations.adjustmentReasonRequired')
    .max(REASON_MAX_LENGTH, 'validations.adjustmentReasonMax'),
});

export type ManualAdjustmentFormData = z.infer<typeof manualAdjustmentSchema>;
