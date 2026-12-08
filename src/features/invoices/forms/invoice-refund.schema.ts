import { z } from 'zod';

const VND_POSITIVE_INT_PATTERN = /^[1-9]\d*$/;
const REASON_MAX_LENGTH = 500;

export const createInvoiceRefundSchema = (maxExcessAmount: number) =>
  z
    .object({
      amount: z
        .string()
        .trim()
        .min(1, 'validations.refundAmountRequired')
        .regex(VND_POSITIVE_INT_PATTERN, 'validations.refundAmountInvalid'),
      reason: z
        .string()
        .trim()
        .min(1, 'validations.refundReasonRequired')
        .max(REASON_MAX_LENGTH, 'validations.refundReasonMax'),
    })
    .superRefine((data, ctx) => {
      if (VND_POSITIVE_INT_PATTERN.test(data.amount) && Number(data.amount) > maxExcessAmount) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['amount'],
          message: 'validations.refundAmountExceedsExcess',
        });
      }
    });

export type InvoiceRefundFormData = z.infer<ReturnType<typeof createInvoiceRefundSchema>>;
