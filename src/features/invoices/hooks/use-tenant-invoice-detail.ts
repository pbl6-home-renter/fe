import { useParams } from 'react-router-dom';
import { InvoiceStatus } from '../enums/invoice-status.enum';
import { useInvoiceDetailQuery } from './use-invoice-detail-query';

export const useTenantInvoiceDetail = () => {
  const { id } = useParams<{ id: string }>();
  const invoiceId = id ?? '';
  const detailQuery = useInvoiceDetailQuery(invoiceId);

  const rawInvoice = detailQuery.data;
  const isVisible =
    rawInvoice?.invoiceStatus === InvoiceStatus.ISSUED ||
    rawInvoice?.invoiceStatus === InvoiceStatus.PAID ||
    rawInvoice?.invoiceStatus === InvoiceStatus.VOID;
  const invoice = isVisible ? rawInvoice : undefined;

  // Keep pending invoices hidden even if cached under shared query keys.
  const isUnavailable = !detailQuery.isLoading && (detailQuery.isError || !invoice);

  return {
    invoiceId,
    invoice,
    isLoading: detailQuery.isLoading,
    isError: detailQuery.isError,
    isUnavailable,
    refetch: detailQuery.refetch,
  };
};
