import { z } from 'zod';
import { INVOICE_MAX_OTHER_FEES } from '../constants/invoices.constants';

export const invoiceOtherFeeItemSchema = z.object({
  name: z.string().trim().min(1, 'validations.feeNameRequired').max(100, 'validations.feeNameMax'),
  amount: z
    .number()
    .nullable()
    .superRefine((val, ctx) => {
      if (val === null) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.feeAmountRequired' });
        return;
      }
      if (!Number.isSafeInteger(val) || val === 0) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'validations.feeAmountInvalid' });
      }
    }),
});

export const invoiceOtherFeesSchema = z.object({
  otherFees: z.array(invoiceOtherFeeItemSchema).max(INVOICE_MAX_OTHER_FEES, 'validations.otherFeesMax'),
  note: z.string().trim().max(500, 'validations.noteMax'),
});

export type InvoiceOtherFeesFormData = z.infer<typeof invoiceOtherFeesSchema>;
