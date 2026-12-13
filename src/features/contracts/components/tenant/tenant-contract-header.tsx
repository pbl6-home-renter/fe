import { useTranslation } from 'react-i18next';
import { Building2, Calendar, Eye, MessageSquare } from 'lucide-react';
import { BackLink } from '@/components/ui/back-link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ROUTES } from '@/config/routes.config';
import { formatDate } from '@/lib/utils/format';
import { LandlordLockedBadge } from '@/features/moderation/components/landlord-locked-badge';
import { ContractStatusBadge } from '../contract-status-badge';
import type { ContractDetailDto } from '../../types/contract.dto';

interface TenantContractHeaderProps {
  contract: ContractDetailDto;
  roomName?: string;
  buildingName?: string;
  canOpenChat: boolean;
  isChatLoading: boolean;
  onOpenRoom?: () => void;
  onOpenChat: () => void;
}

export const TenantContractHeader = ({
  contract,
  roomName,
  buildingName,
  canOpenChat,
  isChatLoading,
  onOpenRoom,
  onOpenChat,
}: TenantContractHeaderProps) => {
  const { t } = useTranslation('contracts');
  const code = `HD-${contract.id.slice(0, 6).toUpperCase()}`;
  const locationParts = [roomName, buildingName].filter(Boolean);

  return (
    <div className="space-y-4">
      <BackLink to={ROUTES.TENANT.CONTRACTS}>{t('tenant.back')}</BackLink>

      <Card className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="tabular-nums text-2xl font-bold tracking-tight text-rentify-text-primary sm:text-3xl">
              {code}
            </h1>
            <ContractStatusBadge status={contract.status} />
            {contract.landlordLocked && <LandlordLockedBadge />}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-rentify-text-secondary">
            {locationParts.length > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Building2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{locationParts.join(' · ')}</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                {formatDate(contract.startDate)} – {formatDate(contract.endDate)}
              </span>
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onOpenRoom && (
            <Button type="button" variant="outline" size="sm" onClick={onOpenRoom} className="gap-1.5">
              <Eye className="h-4 w-4" aria-hidden="true" />
              <span>{t('actions.viewRoomDetail')}</span>
            </Button>
          )}

          {canOpenChat && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onOpenChat}
              isLoading={isChatLoading}
              className="gap-1.5 border-rentify-primary/30 text-rentify-primary hover:bg-rentify-primary/5"
            >
              <MessageSquare className="h-4 w-4" aria-hidden="true" />
              <span>{t('actions.contractChat')}</span>
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};
