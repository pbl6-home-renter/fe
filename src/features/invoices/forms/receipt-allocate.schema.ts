import { z } from 'zod';

const REASON_MAX_LENGTH = 500;

export const receiptAllocateSchema = z.object({
  invoiceId: z.string().trim().min(1, 'validations.allocateInvoiceRequired'),
  reason: z
    .string()
    .trim()
    .min(1, 'validations.allocateReasonRequired')
    .max(REASON_MAX_LENGTH, 'validations.allocateReasonMax'),
});

export type ReceiptAllocateFormData = z.infer<typeof receiptAllocateSchema>;
