import { z } from 'zod';

const REASON_MAX_LENGTH = 500;

export const createInvoiceRefundSchema = (maxExcessAmount: number) =>
  z.object({
    amount: z
      .number()
      .nullable()
      .superRefine((val, ctx) => {
        if (val === null) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.refundAmountRequired' });
          return;
        }
        if (!Number.isSafeInteger(val) || val <= 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.refundAmountInvalid' });
          return;
        }
        if (val > maxExcessAmount) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.refundAmountExceedsExcess' });
        }
      }),
    reason: z
      .string()
      .trim()
      .min(1, 'validations.refundReasonRequired')
      .max(REASON_MAX_LENGTH, 'validations.refundReasonMax'),
  });

export type InvoiceRefundFormData = z.infer<ReturnType<typeof createInvoiceRefundSchema>>;
