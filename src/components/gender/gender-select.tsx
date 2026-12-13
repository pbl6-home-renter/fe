import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import { SegmentedControl } from '@/components/ui/segmented-control';
import {
  GENDERS,
  GENDER_POLICIES,
  PERSON_GENDER_LABEL_KEYS,
  ROOM_GENDER_POLICY_FILTER_VALUES,
  ROOM_GENDER_POLICY_LABEL_KEYS,
  type GenderKind,
} from '@/types/gender';

export interface GenderSelectProps {
  kind: GenderKind;
  value: string | null | undefined;
  onChange: (value: string) => void;
  includeAll?: boolean;
  allValue?: string;
  variant?: 'dropdown' | 'segmented';
  label?: string;
  placeholder?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  itemClassName?: string;
}

export const GenderSelect = ({
  kind,
  value,
  onChange,
  includeAll = false,
  allValue = '',
  variant = 'dropdown',
  label,
  placeholder,
  error,
  disabled = false,
  className,
  itemClassName,
}: GenderSelectProps) => {
  const { t } = useTranslation('common');

  const resolvedLabel = label ?? (kind === 'person' ? t('gender.personLabel') : t('gender.roomPolicyLabel'));
  const resolvedPlaceholder =
    placeholder ?? (kind === 'person' && !includeAll ? t('gender.personPlaceholder') : undefined);

  const options = useMemo(() => {
    if (kind === 'person') {
      const items = GENDERS.map((gender) => ({
        value: gender,
        label: t(PERSON_GENDER_LABEL_KEYS[gender]),
      }));
      return includeAll ? [{ value: allValue, label: t('gender.all') }, ...items] : items;
    }

    if (includeAll) {
      return [
        { value: allValue, label: t('gender.all') },
        ...ROOM_GENDER_POLICY_FILTER_VALUES.map((policy) => ({
          value: policy,
          label: t(ROOM_GENDER_POLICY_LABEL_KEYS[policy]),
        })),
      ];
    }

    return GENDER_POLICIES.map((policy) => ({
      value: policy,
      label: t(ROOM_GENDER_POLICY_LABEL_KEYS[policy]),
    }));
  }, [kind, includeAll, allValue, t]);

  if (variant === 'segmented') {
    return (
      <SegmentedControl
        label={resolvedLabel}
        options={options}
        value={value ?? allValue}
        onChange={onChange}
        className={className}
        itemClassName={itemClassName}
      />
    );
  }

  return (
    <SelectDropdown
      label={resolvedLabel}
      placeholder={resolvedPlaceholder}
      options={options}
      value={value ?? ''}
      error={error}
      disabled={disabled}
      searchable={false}
      className={className}
      onChange={(e) => onChange(e.target.value)}
    />
  );
};
