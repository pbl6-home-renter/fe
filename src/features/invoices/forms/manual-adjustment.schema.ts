import { z } from 'zod';

const REASON_MAX_LENGTH = 500;

export const manualAdjustmentSchema = z.object({
  delta: z
    .number()
    .nullable()
    .superRefine((val, ctx) => {
      if (val === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.adjustmentDeltaRequired' });
        return;
      }
      if (!Number.isSafeInteger(val) || val === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.adjustmentDeltaInvalid' });
      }
    }),
  reason: z
    .string()
    .trim()
    .min(1, 'validations.adjustmentReasonRequired')
    .max(REASON_MAX_LENGTH, 'validations.adjustmentReasonMax'),
});

export type ManualAdjustmentFormData = z.infer<typeof manualAdjustmentSchema>;
