import { useCallback, useMemo, useState } from 'react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { useMarkNotificationReadMutation } from '@/features/notifications/hooks/use-mark-notification-read-mutation';
import { useNotificationsQuery } from '@/features/notifications/hooks/use-notifications-query';
import { Role } from '@/types/role';

const USER_UNLOCKED_MESSAGE_KEY = 'user.unlocked';

export const useLandlordPostUnlockNotice = () => {
  const { role, isActiveUser } = useAuth();
  const isActiveLandlord = role === Role.LANDLORD && isActiveUser;
  const [isDismissing, setIsDismissing] = useState(false);

  const unreadQuery = useNotificationsQuery(true, {
    enabled: isActiveLandlord,
  });

  const markReadMutation = useMarkNotificationReadMutation();

  const unlockNotificationIds = useMemo(() => {
    if (!isActiveLandlord || !unreadQuery.data?.pages) return [];
    const ids: string[] = [];
    for (const page of unreadQuery.data.pages) {
      for (const item of page.items) {
        if (!item.readAt && item.data?.messageKey === USER_UNLOCKED_MESSAGE_KEY) {
          ids.push(item.id);
        }
      }
    }
    return ids;
  }, [isActiveLandlord, unreadQuery.data]);

  const handleDismiss = useCallback(async () => {
    if (unlockNotificationIds.length === 0 || isDismissing) return;
    setIsDismissing(true);
    try {
      await Promise.all(unlockNotificationIds.map((id) => markReadMutation.mutateAsync(id)));
    } finally {
      setIsDismissing(false);
    }
  }, [isDismissing, markReadMutation, unlockNotificationIds]);

  return {
    isVisible: unlockNotificationIds.length > 0,
    isDismissing: isDismissing || markReadMutation.isPending,
    handleDismiss: () => {
      void handleDismiss();
    },
  };
};
