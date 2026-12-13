import { z } from 'zod';
import { Gender } from '@/types/gender';

export const MIN_BIRTH_YEAR = 1900;
export const MAX_BIRTH_YEAR = new Date().getFullYear() - 16;
const MAX_BUDGET = 999_999_999_999_999;

export const roommateProfileSchema = z
  .object({
    isVisible: z.boolean(),
    bio: z.string().max(1000, 'errors.bioTooLong').nullable().optional(),
    gender: z.enum([Gender.MALE, Gender.FEMALE, Gender.OTHER]).nullable().optional(),
    birthYear: z
      .number()
      .int('errors.birthYearInvalid')
      .min(MIN_BIRTH_YEAR, 'errors.birthYearInvalid')
      .max(MAX_BIRTH_YEAR, 'errors.birthYearInvalid')
      .nullable()
      .optional(),
    occupation: z.string().max(100, 'errors.occupationTooLong').nullable().optional(),
    preferredProvince: z.string().max(100).nullable().optional(),
    preferredDistrict: z.string().max(100).nullable().optional(),
    preferredArea: z.string().max(255).nullable().optional(),
    budgetMin: z
      .number()
      .int('errors.budgetInvalid')
      .min(0, 'errors.budgetInvalid')
      .max(MAX_BUDGET, 'errors.budgetTooLarge')
      .nullable()
      .optional(),
    budgetMax: z
      .number()
      .int('errors.budgetInvalid')
      .min(0, 'errors.budgetInvalid')
      .max(MAX_BUDGET, 'errors.budgetTooLarge')
      .nullable()
      .optional(),
    moveInOn: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'errors.moveInDateInvalid')
      .nullable()
      .optional()
      .or(z.literal('')),
    lifestyle: z
      .object({
        cleanAndTidy: z.boolean().optional(),
        earlyBird: z.boolean().optional(),
        nightOwl: z.boolean().optional(),
        petFriendly: z.boolean().optional(),
        smoking: z.boolean().optional(),
        cooking: z.boolean().optional(),
        guestsAllowed: z.boolean().optional(),
      })
      .optional(),
  })
  .superRefine((data, ctx) => {
    if (data.isVisible && !data.bio?.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'errors.bioRequiredWhenVisible',
        path: ['bio'],
      });
    }

    if (data.budgetMin != null && data.budgetMax != null && data.budgetMin > data.budgetMax) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'errors.budgetMaxBelowMin',
        path: ['budgetMax'],
      });
    }
  });

export type RoommateProfileFormData = z.infer<typeof roommateProfileSchema>;
