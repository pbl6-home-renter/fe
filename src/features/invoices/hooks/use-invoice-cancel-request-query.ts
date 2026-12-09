import { useQuery } from '@tanstack/react-query';
import type { QueryHookOptions } from '@/lib/query/types';
import { invoicesApi } from '../api/invoices.api';
import { INVOICES_QUERY_KEYS } from '../constants/invoices.constants';
import { InvoiceCancelOperationStatus } from '../enums/invoice-cancel-status.enum';
import type { InvoiceCancelOperationDto } from '../types/invoices.dto';

const CANCEL_POLL_INTERVAL_MS = 3_000;

export const useInvoiceCancelRequestQuery = (
  invoiceId: string,
  requestId: string,
  options?: QueryHookOptions<InvoiceCancelOperationDto>,
) =>
  useQuery({
    queryKey: INVOICES_QUERY_KEYS.CANCEL_REQUEST(invoiceId, requestId),
    queryFn: () => invoicesApi.getCancelRequest(invoiceId, requestId),
    networkMode: 'always',
    retry: false,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (status === InvoiceCancelOperationStatus.SUCCEEDED || status === InvoiceCancelOperationStatus.FAILED) {
        return false;
      }
      return CANCEL_POLL_INTERVAL_MS;
    },
    ...options,
  });
