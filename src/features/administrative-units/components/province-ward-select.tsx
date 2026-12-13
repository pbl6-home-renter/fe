import { useId } from 'react';
import { SelectDropdown } from '@/components/ui/select-dropdown';
import { useProvinceWardSelect } from '../hooks/use-province-ward-select';

export interface ProvinceWardSelectProps {
  province?: string;
  ward?: string;
  onChange?: (values: { province: string; ward: string }) => void;
  provinceError?: string;
  wardError?: string;
  disabled?: boolean;
  isLocked?: boolean;
  className?: string;
  groupLabel?: string;
  provinceLabel?: string;
  wardLabel?: string;
}

export const ProvinceWardSelect = ({
  province,
  ward,
  onChange,
  provinceError,
  wardError,
  disabled = false,
  isLocked = false,
  className = 'grid grid-cols-1 md:grid-cols-2 gap-4',
  groupLabel,
  provinceLabel,
  wardLabel,
}: ProvinceWardSelectProps) => {
  const {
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
  } = useProvinceWardSelect({
    province,
    ward,
    onChange,
    groupLabel,
    provinceLabel,
    wardLabel,
  });

  const groupLabelId = useId();

  return (
    <div role="group" aria-labelledby={resolvedGroupLabel ? groupLabelId : undefined} className="space-y-2">
      {resolvedGroupLabel && (
        <p id={groupLabelId} className="text-xs font-semibold text-rentify-text-primary">
          {resolvedGroupLabel}
        </p>
      )}
      <div className={className}>
        <SelectDropdown
          label={resolvedProvinceLabel}
          placeholder={resolvedProvincePlaceholder}
          options={provinceOptions}
          value={province}
          disabled={disabled || isLocked || isProvincesLoading}
          error={provinceError}
          onChange={handleProvinceChange}
        />

        <SelectDropdown
          label={resolvedWardLabel}
          placeholder={resolvedWardPlaceholder}
          options={wardOptions}
          value={ward}
          disabled={disabled || isLocked || !selectedProvince || isWardsLoading}
          error={wardError}
          onChange={handleWardChange}
        />
      </div>
    </div>
  );
};
