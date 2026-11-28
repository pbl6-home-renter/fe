import { useTranslation } from 'react-i18next';
import { Lock } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils/cn';

export interface LandlordLockedBadgeProps {
  className?: string;
}

export const LandlordLockedBadge = ({ className }: LandlordLockedBadgeProps) => {
  const { t } = useTranslation('common');

  return (
    <Badge
      variant="warning"
      leadingIcon={<Lock className="h-3 w-3" aria-hidden="true" />}
      className={cn('whitespace-nowrap shrink-0', className)}
    >
      {t('lockedAccountLabels.landlordLocked')}
    </Badge>
  );
};
