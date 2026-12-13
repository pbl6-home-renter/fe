import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { SelectOption } from '@/components/ui/select-dropdown';
import type { AdministrativeProvinceDto, AdministrativeWardDto } from '../types/administrative-unit.types';
import { useProvincesQuery, useWardsQuery } from './use-administrative-units';

const EMPTY_PROVINCES: AdministrativeProvinceDto[] = [];
const EMPTY_WARDS: AdministrativeWardDto[] = [];

export interface UseProvinceWardSelectParams {
  province?: string;
  ward?: string;
  onChange?: (values: { province: string; ward: string }) => void;
  groupLabel?: string;
  provinceLabel?: string;
  wardLabel?: string;
}

export const useProvinceWardSelect = ({
  province,
  ward,
  onChange,
  groupLabel,
  provinceLabel,
  wardLabel,
}: UseProvinceWardSelectParams) => {
  const { t } = useTranslation('common');

  const { data: provinces = EMPTY_PROVINCES, isLoading: isProvincesLoading } = useProvincesQuery();

  const selectedProvince = useMemo(() => provinces.find((p) => p.name === province), [provinces, province]);

  const { data: wards = EMPTY_WARDS, isLoading: isWardsLoading } = useWardsQuery(selectedProvince?.code);

  const provinceOptions: SelectOption[] = useMemo(() => {
    const list: SelectOption[] = provinces.map((p) => ({ value: p.name, label: p.name }));
    if (province && !provinces.some((p) => p.name === province)) {
      list.unshift({ value: province, label: province });
    }
    return list;
  }, [provinces, province]);

  const wardOptions: SelectOption[] = useMemo(() => {
    const list: SelectOption[] = wards.map((w) => ({ value: w.name, label: w.name }));
    if (ward && !wards.some((w) => w.name === ward)) {
      list.unshift({ value: ward, label: ward });
    }
    return list;
  }, [wards, ward]);

  const handleProvinceChange = (e: { target: { value: string } }) => {
    const nextProvince = e.target.value;
    onChange?.({ province: nextProvince, ward: '' });
  };

  const handleWardChange = (e: { target: { value: string } }) => {
    const nextWard = e.target.value;
    onChange?.({ province: province ?? '', ward: nextWard });
  };

  const resolvedGroupLabel = groupLabel ?? t('administrativeUnits.location');
  const resolvedProvinceLabel = provinceLabel ?? t('administrativeUnits.province');
  const resolvedWardLabel = wardLabel ?? t('administrativeUnits.ward');

  const resolvedProvincePlaceholder = isProvincesLoading
    ? t('administrativeUnits.loadingProvinces')
    : t('administrativeUnits.selectProvince');

  const resolvedWardPlaceholder = !selectedProvince
    ? t('administrativeUnits.selectProvinceFirst')
    : isWardsLoading
      ? t('administrativeUnits.loadingWards')
      : t('administrativeUnits.selectWard');

  return {
    provinceOptions,
    wardOptions,
    selectedProvince,
    isProvincesLoading,
    isWardsLoading,
    handleProvinceChange,
    handleWardChange,
    resolvedGroupLabel,
    resolvedProvinceLabel,
    resolvedWardLabel,
    resolvedProvincePlaceholder,
    resolvedWardPlaceholder,
  };
};
