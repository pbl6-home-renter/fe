import { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  PERSON_GENDER_LABEL_KEYS,
  ROOM_GENDER_POLICY_LABEL_KEYS,
  isValidGender,
  isValidGenderPolicy,
  type GenderKind,
} from '@/types/gender';

export const useGenderLabel = () => {
  const { t } = useTranslation('common');

  const getGenderLabel = useCallback(
    (kind: GenderKind, value: string | null | undefined): string | null => {
      if (!value) return null;
      const normalized = value.trim().toLowerCase();

      if (kind === 'person') {
        return isValidGender(normalized) ? t(PERSON_GENDER_LABEL_KEYS[normalized]) : null;
      }

      return isValidGenderPolicy(normalized) ? t(ROOM_GENDER_POLICY_LABEL_KEYS[normalized]) : null;
    },
    [t],
  );

  return { getGenderLabel };
};
