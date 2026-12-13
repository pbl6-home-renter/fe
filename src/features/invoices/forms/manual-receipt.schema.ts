import { z } from 'zod';
import { PaymentReceiptMethod } from '../enums/payment-collection.enum';

const NOTE_MAX_LENGTH = 500;

export const manualReceiptSchema = z
  .object({
    method: z.enum([PaymentReceiptMethod.CASH, PaymentReceiptMethod.EXTERNAL_TRANSFER]),
    amount: z
      .number()
      .nullable()
      .superRefine((val, ctx) => {
        if (val === null) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.manualAmountRequired' });
          return;
        }
        if (!Number.isSafeInteger(val) || val <= 0) {
          ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.manualAmountInvalid' });
        }
      }),
    note: z.string().trim().min(1, 'validations.manualNoteRequired').max(NOTE_MAX_LENGTH, 'validations.manualNoteMax'),
    acknowledgedOutsideSepay: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.method === PaymentReceiptMethod.EXTERNAL_TRANSFER && !data.acknowledgedOutsideSepay) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['acknowledgedOutsideSepay'],
        message: 'validations.acknowledgeOutsideSepayRequired',
      });
    }
  });

export type ManualReceiptFormData = z.infer<typeof manualReceiptSchema>;
