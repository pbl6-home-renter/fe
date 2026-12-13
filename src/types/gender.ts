export const Gender = {
  MALE: 'male',
  FEMALE: 'female',
  OTHER: 'other',
} as const;

export type Gender = (typeof Gender)[keyof typeof Gender];

export const GENDERS = Object.values(Gender) as readonly Gender[];

export const isValidGender = (value: string | null | undefined): value is Gender =>
  Boolean(value && GENDERS.includes(value as Gender));

export const GenderPolicy = {
  ANY: 'any',
  MALE: 'male',
  FEMALE: 'female',
} as const;

export type GenderPolicy = (typeof GenderPolicy)[keyof typeof GenderPolicy];

export const GENDER_POLICIES = Object.values(GenderPolicy) as readonly GenderPolicy[];

export const isValidGenderPolicy = (value: string | null | undefined): value is GenderPolicy =>
  Boolean(value && GENDER_POLICIES.includes(value as GenderPolicy));

export type GenderKind = 'person' | 'roomPolicy';

export const PERSON_GENDER_LABEL_KEYS = {
  [Gender.MALE]: 'gender.person.male',
  [Gender.FEMALE]: 'gender.person.female',
  [Gender.OTHER]: 'gender.person.other',
} as const satisfies Record<Gender, string>;

export const ROOM_GENDER_POLICY_LABEL_KEYS = {
  [GenderPolicy.ANY]: 'gender.roomPolicy.any',
  [GenderPolicy.MALE]: 'gender.roomPolicy.male',
  [GenderPolicy.FEMALE]: 'gender.roomPolicy.female',
} as const satisfies Record<GenderPolicy, string>;

export const ROOM_GENDER_POLICY_FILTER_VALUES: readonly GenderPolicy[] = [GenderPolicy.MALE, GenderPolicy.FEMALE];
