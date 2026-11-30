import { z } from 'zod';

export const paymentAccountSchema = z.object({
  bankCode: z
    .string()
    .trim()
    .min(1, 'validations.bankCodeRequired')
    .min(2, 'validations.bankCodeLength')
    .max(20, 'validations.bankCodeLength'),
  accountNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{6,20}$/, 'validations.accountNumberInvalid'),
});

export type PaymentAccountFormData = z.infer<typeof paymentAccountSchema>;
