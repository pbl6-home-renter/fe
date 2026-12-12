import { useTranslation } from 'react-i18next';
import { Building2 } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { BuildingAdminDetailDto } from '../../types/building.dto';

interface ApprovalSpecsCardProps {
  building: BuildingAdminDetailDto;
}

export const ApprovalSpecsCard = ({ building }: ApprovalSpecsCardProps) => {
  const { t } = useTranslation('buildings');

  return (
    <Card className="space-y-4">
      <div className="pb-3 border-b border-rentify-divider">
        <h3 className="text-base font-bold text-rentify-text-primary flex items-center gap-2">
          <Building2 className="w-4 h-4 text-rentify-primary" />
          <span>{t('admin.buildingInfoTitle')}</span>
        </h3>
        <p className="text-xs text-rentify-text-secondary mt-0.5">{t('admin.buildingInfoDesc')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
        <div className="p-3.5 rounded-xl bg-surface-container-low/60 space-y-1">
          <span className="text-rentify-text-secondary">{t('admin.fieldName')}</span>
          <p className="font-semibold text-sm text-rentify-text-primary">{building.name}</p>
        </div>

        <div className="p-3.5 rounded-xl bg-surface-container-low/60 space-y-1">
          <span className="text-rentify-text-secondary">{t('admin.fieldScale')}</span>
          <p className="font-semibold text-sm text-rentify-text-primary tabular-nums">
            {building.totalFloors
              ? t('admin.floorsCount', { count: building.totalFloors })
              : t('admin.fieldScaleDefault')}
          </p>
        </div>

        <div className="sm:col-span-2 p-3.5 rounded-xl bg-surface-container-low/60 space-y-1">
          <span className="text-rentify-text-secondary">{t('admin.fieldAddress')}</span>
          <p className="font-semibold text-sm text-rentify-text-primary">
            {building.address}, {building.ward}, {building.province}
          </p>
        </div>

        {building.description && (
          <div className="sm:col-span-2 p-3.5 rounded-xl bg-surface-container-low/60 space-y-1">
            <span className="text-rentify-text-secondary">{t('admin.fieldDescription')}</span>
            <p className="text-rentify-text-primary leading-relaxed whitespace-pre-line">{building.description}</p>
          </div>
        )}
      </div>
    </Card>
  );
};
