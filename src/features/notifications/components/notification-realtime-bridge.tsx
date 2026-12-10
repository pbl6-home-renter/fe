import { createElement, useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useSocket } from '@/features/realtime/hooks/use-socket';
import { useNotify } from '@/lib/notifications/use-notify';
import {
  NOTIFICATION_QUERY_KEY,
  NOTIFICATION_SOCKET_EVENTS,
  PAYMENT_NOTIFICATION_MESSAGE_KEYS,
} from '../constants/notification.constants';
import { useNotificationPreferencesQuery } from '../hooks/use-notification-preferences-query';
import { useMarkNotificationReadMutation } from '../hooks/use-mark-notification-read-mutation';
import { BusinessNotificationToast } from './business-notification-toast';
import { isNotificationCreatedEvent } from '../utils/notification-event.guard';
import { ROUTES } from '@/config/routes.config';
import { ISSUE_QUERY_KEYS } from '@/features/issues/constants/issue.constants';
import { useTranslation } from 'react-i18next';
import { getNotificationContent, getNotificationDestination } from '../utils/notification-registry';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { INVOICES_QUERY_KEYS, INVOICE_PAYMENT_QUERY_KEYS } from '@/features/invoices/constants/invoices.constants';

export const NotificationRealtimeBridge = () => {
  const { socket } = useSocket();
  const client = useQueryClient();
  const navigate = useNavigate();
  const notify = useNotify();
  const { t } = useTranslation('notifications');
  const { role } = useAuth();
  const preferences = useNotificationPreferencesQuery();
  const { mutate: markRead } = useMarkNotificationReadMutation();
  const seenIds = useRef(new Set<string>());
  const enabledCategories = useMemo(
    () => new Set(preferences.data?.filter((item) => item.pushEnabled).map((item) => item.type) ?? []),
    [preferences.data],
  );

  useEffect(() => {
    if (!socket) return;
    const sync = () => void client.invalidateQueries({ queryKey: NOTIFICATION_QUERY_KEY });
    const onCreated = (payload: unknown) => {
      sync();
      if (!isNotificationCreatedEvent(payload) || seenIds.current.has(payload.notificationId)) return;
      if (payload.type === 'issue') void client.invalidateQueries({ queryKey: ISSUE_QUERY_KEYS.ALL });
      if (payload.data?.messageKey === PAYMENT_NOTIFICATION_MESSAGE_KEYS.RECEIVED) {
        const invoiceId = payload.data.invoiceId;
        if (typeof invoiceId === 'string' && invoiceId.trim()) {
          void client.invalidateQueries({ queryKey: INVOICE_PAYMENT_QUERY_KEYS.BY_INVOICE(invoiceId.trim()) });
          void client.invalidateQueries({ queryKey: INVOICES_QUERY_KEYS.ALL });
        }
      }
      seenIds.current.add(payload.notificationId);
      if (seenIds.current.size > 500) {
        const oldestId = seenIds.current.values().next().value;
        if (oldestId) seenIds.current.delete(oldestId);
      }
      if (!enabledCategories.has(payload.type) || document.visibilityState !== 'visible') return;

      const content = getNotificationContent(payload, t);

      const destination = getNotificationDestination(payload, role) ?? ROUTES.NOTIFICATIONS;
      notify.custom(
        () =>
          createElement(BusinessNotificationToast, {
            category: payload.type,
            title: content.title,
            body: content.body,
          }),
        {
          id: payload.notificationId,
          duration: 6000,
          onClick: () => {
            markRead(payload.notificationId);
            navigate(destination);
          },
        },
      );
    };
    socket.on(NOTIFICATION_SOCKET_EVENTS.CREATED, onCreated);
    socket.on(NOTIFICATION_SOCKET_EVENTS.READ_STATE_UPDATED, sync);
    return () => {
      socket.off(NOTIFICATION_SOCKET_EVENTS.CREATED, onCreated);
      socket.off(NOTIFICATION_SOCKET_EVENTS.READ_STATE_UPDATED, sync);
    };
  }, [client, enabledCategories, markRead, navigate, notify, role, socket, t]);

  return null;
};
