import { useCallback, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { invoicesApi } from '@/features/invoices/api/invoices.api';
import { InvoiceStatus } from '@/features/invoices/enums/invoice-status.enum';
import { useNotify } from '@/lib/notifications/use-notify';

export interface UseDraftInvoiceRegenerateHintOptions {
  buildingId: string;
  period: string;
}

export const useDraftInvoiceRegenerateHint = ({ buildingId, period }: UseDraftInvoiceRegenerateHintOptions) => {
  const { t } = useTranslation('meterReadings');
  const notify = useNotify();
  const [visibleScope, setVisibleScope] = useState<string | null>(null);
  const currentScope = `${buildingId}:${period}`;

  const { mutate: checkDraftInvoices } = useMutation({
    mutationFn: (roomId?: string) =>
      invoicesApi.getInvoices({
        filter: {
          buildingId,
          period,
          ...(roomId ? { roomId } : {}),
          status: InvoiceStatus.PENDING,
        },
        pageSize: 1,
      }),
    meta: { skipGlobalLoading: true },
    onSuccess: (result) => {
      if (result.pagination.totalItems > 0) {
        setVisibleScope(currentScope);
        notify.info(t('messages.draftInvoiceNeedsRegenerate'));
      }
    },
    onError: () => {
      // Non-blocking hint: ignore secondary lookup errors.
    },
  });

  const checkAfterReadingUpdated = useCallback(
    (roomId?: string) => {
      if (!buildingId || !period) return;
      checkDraftInvoices(roomId);
    },
    [buildingId, checkDraftInvoices, period],
  );

  const dismiss = useCallback(() => {
    setVisibleScope(null);
  }, []);

  return {
    isVisible: visibleScope === currentScope,
    checkAfterReadingUpdated,
    dismiss,
  };
};
