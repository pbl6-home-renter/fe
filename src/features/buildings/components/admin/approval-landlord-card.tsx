import { useTranslation } from 'react-i18next';
import { User } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils/cn';
import type { BuildingAdminDetailDto } from '../../types/building.dto';

interface ApprovalLandlordCardProps {
  landlord?: BuildingAdminDetailDto['landlord'] | null;
}

interface LandlordFieldItem {
  key: string;
  labelKey:
    'admin.fieldLandlordName' | 'admin.fieldLandlordPhone' | 'admin.fieldLandlordEmail' | 'admin.fieldLandlordCccd';
  value?: string | null;
  tabular?: boolean;
  breakAll?: boolean;
}

export const ApprovalLandlordCard = ({ landlord }: ApprovalLandlordCardProps) => {
  const { t } = useTranslation('buildings');

  const fields: LandlordFieldItem[] = [
    { key: 'name', labelKey: 'admin.fieldLandlordName', value: landlord?.name },
    { key: 'phone', labelKey: 'admin.fieldLandlordPhone', value: landlord?.phone, tabular: true },
    { key: 'email', labelKey: 'admin.fieldLandlordEmail', value: landlord?.email, breakAll: true },
    { key: 'cccdNumber', labelKey: 'admin.fieldLandlordCccd', value: landlord?.cccdNumber, tabular: true },
  ];

  return (
    <Card className="space-y-4">
      <div className="border-b border-rentify-divider pb-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-rentify-text-primary">
          <User className="h-4 w-4 shrink-0 text-rentify-primary" aria-hidden="true" />
          <span>{t('admin.landlordInfoTitle')}</span>
        </h2>
        <p className="mt-0.5 text-xs text-rentify-text-secondary">{t('admin.landlordInfoDesc')}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => {
          const trimmed = field.value?.trim();
          const hasValue = Boolean(trimmed);

          return (
            <div key={field.key} className="min-w-0 space-y-1 rounded-xl bg-rentify-surface-container-low p-3.5">
              <span className="block text-xs text-rentify-text-secondary">{t(field.labelKey)}</span>
              <p
                className={cn(
                  'text-sm',
                  hasValue ? 'font-semibold text-rentify-text-primary' : 'font-normal text-rentify-text-secondary',
                  hasValue && field.tabular && 'tabular-nums',
                  field.breakAll && 'break-words',
                )}
              >
                {hasValue ? trimmed : t('admin.notProvided')}
              </p>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
