import { useTranslation } from 'react-i18next';
import { LogOut, UserCheck, Users } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/feedback/empty-state';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { formatDate } from '@/lib/utils/format';
import { UserAvatar } from '@/features/users/components/user-avatar';
import { ContractMemberRow } from '../members/contract-member-row';
import { useContractMembersQuery } from '../../hooks/use-contract-members-query';

interface TenantContractMembersCardProps {
  contractId: string;
}

export const TenantContractMembersCard = ({ contractId }: TenantContractMembersCardProps) => {
  const { t } = useTranslation('contracts');
  const { data, isLoading, isError, refetch } = useContractMembersQuery(contractId);
  const members = data?.items ?? [];

  const activeMembers = members.filter((member) => member.status === 'active');
  const leftMembers = members.filter((member) => member.status === 'left');

  return (
    <Card className="space-y-5 p-5">
      <div className="flex items-center gap-2.5 border-b border-rentify-divider pb-3">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rentify-primary-container text-rentify-primary">
          <Users className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-base font-semibold text-rentify-text-primary">{t('members.title')}</h2>
          <p className="text-xs text-rentify-text-secondary">{t('members.description')}</p>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2" role="status" aria-label={t('members.title')}>
          <Skeleton className="h-24 w-full rounded-xl" />
          <Skeleton className="h-24 w-full rounded-xl" />
        </div>
      ) : isError && !data ? (
        <ErrorState onRetry={() => void refetch()} />
      ) : (
        <div className="space-y-5">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-rentify-success" aria-hidden="true" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-rentify-text-secondary">
                {t('members.activeGroup')} ({activeMembers.length})
              </h3>
            </div>

            {activeMembers.length === 0 ? (
              <EmptyState
                icon={Users}
                title={t('members.emptyActiveTitle')}
                description={t('tenant.membersEmptyDesc')}
              />
            ) : (
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {activeMembers.map((member) => (
                  <ContractMemberRow key={member.id} member={member} isActiveContract={false} />
                ))}
              </div>
            )}
          </div>

          {leftMembers.length > 0 && (
            <div className="space-y-3 border-t border-rentify-divider pt-4">
              <div className="flex items-center gap-2">
                <LogOut className="h-4 w-4 text-rentify-text-secondary" aria-hidden="true" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-rentify-text-secondary">
                  {t('members.leftGroup')} ({leftMembers.length})
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-3 opacity-80 md:grid-cols-2">
                {leftMembers.map((member) => (
                  <div
                    key={member.id}
                    className="space-y-1 rounded-xl border border-rentify-divider bg-rentify-surface-container-low p-3 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex min-w-0 items-center gap-2">
                        <UserAvatar
                          name={member.tenantName}
                          src={member.tenantAvatarUrl}
                          size="xs"
                          className="grayscale"
                        />
                        <span className="truncate font-semibold text-rentify-text-primary">
                          {member.tenantName || '—'}
                        </span>
                      </span>
                      <Badge variant="secondary">{t('members.leftBadge')}</Badge>
                    </div>
                    <p className="text-rentify-text-secondary">{member.tenantPhone || '—'}</p>
                    <p className="text-xs text-rentify-text-secondary">
                      {t('members.stayDuration', {
                        from: formatDate(member.joinedAt),
                        to: member.leftAt ? formatDate(member.leftAt) : '—',
                      })}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
};
