import { useTranslation } from 'react-i18next';
import {
  Building2,
  Calendar,
  Car,
  CreditCard,
  FileText,
  Phone,
  ShieldCheck,
  StickyNote,
  User,
  UserCheck,
  UserX,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { formatDate, formatVnd } from '@/lib/utils/format';
import { ContractStatus } from '../../enums/contract-status.enum';
import type { ContractDetailDto } from '../../types/contract.dto';

interface TenantContractInfoCardProps {
  contract: ContractDetailDto;
  roomName?: string;
  buildingName?: string;
}

const getRemainingDays = (endDate: string): number | null => {
  const end = new Date(endDate);
  if (Number.isNaN(end.getTime())) return null;
  const now = new Date();
  const diffMs = end.getTime() - now.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
};

export const TenantContractInfoCard = ({ contract, roomName, buildingName }: TenantContractInfoCardProps) => {
  const { t } = useTranslation('contracts');

  const displayRoomName = roomName || contract.roomName || '';
  const remainingDays = contract.status === ContractStatus.ACTIVE ? getRemainingDays(contract.endDate) : null;

  return (
    <div className="space-y-6">
      {/* Key Financial & Term Highlights */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="space-y-1.5 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-rentify-text-secondary">
            <CreditCard className="h-3.5 w-3.5 text-rentify-primary" aria-hidden="true" />
            <span>{t('tenant.monthlyRentLabel')}</span>
          </div>
          <p className="tabular-nums text-xl font-bold text-rentify-primary">{formatVnd(contract.rentPrice)}</p>
          <p className="text-xs text-rentify-text-secondary">{t('detail.perMonth')}</p>
        </Card>

        <Card className="space-y-1.5 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-rentify-text-secondary">
            <ShieldCheck className="h-3.5 w-3.5 text-rentify-success" aria-hidden="true" />
            <span>{t('tenant.depositLabel')}</span>
          </div>
          <p className="tabular-nums text-xl font-bold text-rentify-text-primary">
            {formatVnd(contract.depositAmount)}
          </p>
          <p className="text-xs text-rentify-text-secondary">{t('tenant.depositHint')}</p>
        </Card>

        <Card className="space-y-1.5 p-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-rentify-text-secondary">
            <Calendar className="h-3.5 w-3.5 text-rentify-primary" aria-hidden="true" />
            <span>{t('detail.duration')}</span>
          </div>
          <p className="pt-1 tabular-nums text-sm font-bold text-rentify-text-primary">
            {formatDate(contract.startDate)} – {formatDate(contract.endDate)}
          </p>
          <p className="text-xs text-rentify-text-secondary">
            {remainingDays !== null && remainingDays > 0
              ? t('tenant.remainingDays', { count: remainingDays })
              : t(`status.${contract.status}`)}
          </p>
        </Card>
      </div>

      {/* Detailed Info Card */}
      <Card className="space-y-5 p-5">
        <div className="flex items-center gap-2 border-b border-rentify-divider pb-3">
          <FileText className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
          <h2 className="font-semibold text-rentify-text-primary">{t('detail.infoTitle')}</h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Room & Building (shown when available) */}
          {(displayRoomName || buildingName) && (
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
                <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{t('detail.roomAndBuilding')}</span>
              </div>
              {displayRoomName && <p className="font-semibold text-rentify-text-primary">{displayRoomName}</p>}
              {buildingName && <p className="text-xs text-rentify-text-secondary">{buildingName}</p>}
            </div>
          )}

          {/* Representative */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
              <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('detail.representative')}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-semibold text-rentify-text-primary">{contract.tenantName || '—'}</p>
              {contract.tenantId ? (
                <Badge
                  variant="success"
                  className="px-1.5 py-0 text-xs"
                  leadingIcon={<UserCheck className="h-2.5 w-2.5" />}
                >
                  {t('members.linkedBadge')}
                </Badge>
              ) : (
                <Badge
                  variant="secondary"
                  className="px-1.5 py-0 text-xs text-rentify-text-secondary"
                  leadingIcon={<UserX className="h-2.5 w-2.5" />}
                >
                  {t('members.unlinkedBadge')}
                </Badge>
              )}
            </div>
            {contract.tenantPhone && (
              <p className="flex items-center gap-1 text-xs tabular-nums text-rentify-text-secondary">
                <Phone className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>{contract.tenantPhone}</span>
              </p>
            )}
          </div>

          {/* Vehicles */}
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-rentify-text-secondary">
              <Car className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{t('detail.vehicles')}</span>
            </div>
            <p className="text-sm font-semibold text-rentify-text-primary">
              {contract.vehicleCount !== null && contract.vehicleCount !== undefined
                ? t('detail.vehicleUnit', { count: contract.vehicleCount })
                : t('detail.noVehicles')}
            </p>
          </div>
        </div>

        {/* Notes */}
        <div className="rounded-xl border border-rentify-divider bg-surface-container-low p-3.5 text-sm">
          <div className="mb-1 flex items-center gap-1.5 text-xs font-semibold text-rentify-text-secondary">
            <StickyNote className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t('detail.notes')}</span>
          </div>
          <p className="text-sm text-rentify-text-primary">{contract.description || t('detail.noNotes')}</p>
        </div>
      </Card>
    </div>
  );
};
