import { z } from 'zod';

const PHONE_REGEX = /^(0[0-9]{9}|\+84[0-9]{9})$/;
export const profileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'validations.nameRequired')
    .min(2, 'validations.nameMin')
    .max(254, 'validations.nameMax'),
  phone: z.string().trim().min(1, 'validations.phoneRequired').regex(PHONE_REGEX, 'validations.phoneInvalid'),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
