import { z } from 'zod';
import { Gender } from '@/types/gender';

export const MIN_BIRTH_YEAR = 1900;
export const MAX_BIRTH_YEAR = new Date().getFullYear() - 16;

export const roommateProfileSchema = z.object({
  isVisible: z.boolean(),
  bio: z.string().max(1000).nullable().optional(),
  gender: z.enum([Gender.MALE, Gender.FEMALE, Gender.OTHER]).nullable().optional(),
  birthYear: z
    .number()
    .int('profile.errors.birthYearInvalid')
    .min(MIN_BIRTH_YEAR, 'profile.errors.birthYearInvalid')
    .max(MAX_BIRTH_YEAR, 'profile.errors.birthYearInvalid')
    .nullable()
    .optional(),
  occupation: z.string().max(100).nullable().optional(),
  preferredProvince: z.string().max(100).nullable().optional(),
  preferredDistrict: z.string().max(100).nullable().optional(),
  preferredArea: z.string().max(255).nullable().optional(),
  budgetMin: z.number().int().min(0).nullable().optional(),
  budgetMax: z.number().int().min(0).nullable().optional(),
  moveInOn: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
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
});

export type RoommateProfileFormData = z.infer<typeof roommateProfileSchema>;
