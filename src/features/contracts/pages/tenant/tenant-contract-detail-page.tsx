import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { BackLink } from '@/components/ui/back-link';
import { ROUTES } from '@/config/routes.config';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { TenantContractHeader } from '../../components/tenant/tenant-contract-header';
import { TenantContractInfoCard } from '../../components/tenant/tenant-contract-info-card';
import { TenantContractMembersCard } from '../../components/tenant/tenant-contract-members-card';
import { TenantContractSidebar } from '../../components/tenant/tenant-contract-sidebar';
import { useContractChat } from '../../hooks/use-contract-chat';
import { useContractQuery } from '../../hooks/use-contract-query';

interface TenantContractLocationState {
  roomName?: string;
  buildingName?: string;
}

export const TenantContractDetailPage = () => {
  const { t } = useTranslation('contracts');
  const navigate = useNavigate();
  const location = useLocation();
  const { isLocked } = useAuth();
  const { id } = useParams<{ id: string }>();

  const locationState = (location.state as TenantContractLocationState | null) ?? null;
  const { data: contract, isLoading, isError, refetch } = useContractQuery(id);
  const { openContractChat, isChatLoading } = useContractChat(contract);

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label={t('tenant.detailTitle')}>
        <Skeleton className="h-6 w-44 rounded-lg" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
              <Skeleton className="h-28 rounded-2xl" />
            </div>
            <Skeleton className="h-64 rounded-2xl" />
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (isError || !contract) {
    return (
      <div className="space-y-4">
        <BackLink to={ROUTES.TENANT.CONTRACTS}>{t('tenant.back')}</BackLink>
        <ErrorState title={t('tenant.detailUnavailable')} onRetry={() => void refetch()} />
      </div>
    );
  }

  const roomName = contract.roomName || locationState?.roomName;
  const buildingName = locationState?.buildingName;

  return (
    <div className="space-y-6">
      <TenantContractHeader
        contract={contract}
        roomName={roomName}
        buildingName={buildingName}
        canOpenChat={!isLocked}
        isChatLoading={isChatLoading}
        onOpenRoom={
          contract.roomId
            ? () =>
                navigate(ROUTES.ROOM_DETAIL(contract.roomId), {
                  state: { from: ROUTES.TENANT.CONTRACT_DETAIL(contract.id) },
                })
            : undefined
        }
        onOpenChat={openContractChat}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <TenantContractInfoCard contract={contract} roomName={roomName} buildingName={buildingName} />
          <TenantContractMembersCard contractId={contract.id} />
        </div>

        <div className="lg:col-span-1">
          <TenantContractSidebar contract={contract} />
        </div>
      </div>
    </div>
  );
};
