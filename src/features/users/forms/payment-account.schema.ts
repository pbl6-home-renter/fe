import { z } from 'zod';

export const paymentAccountSchema = z.object({
  bankCode: z.string().trim().min(2, 'validations.bankCodeRequired').max(30, 'validations.bankCodeLength'),
  accountNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{6,20}$/, 'validations.accountNumberInvalid'),
});

export type PaymentAccountFormData = z.infer<typeof paymentAccountSchema>;
