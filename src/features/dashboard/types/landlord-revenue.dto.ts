import type { PaginationMeta } from '@/types/api';

export interface RevenueStatisticsParams {
  from?: string;
  to?: string;
  buildingId?: string;
  debtPeriod?: string;
  debtPage?: number;
  debtPageSize?: number;
}

export interface RevenuePeriodDto {
  period: string;
  issuedTotal: string;
  invoiceCount: number;
  collectedAmount: string | null;
  refundedAmount: string | null;
  netCollectedAmount: string | null;
  outstandingAmount: string | null;
  excessAmount: string | null;
  unpaidCount: number | null;
  partialCount: number | null;
  paidCount: number | null;
  overpaidCount: number | null;
}

export interface RevenueDebtItemDto {
  invoiceId: string;
  invoiceCode: string;
  period: string;
  totalAmount: string;
  buildingId: string;
  buildingName: string;
  roomId: string;
  roomName: string;
  collectedAmount: string;
  outstandingAmount: string;
}

export interface RevenueDebtPageDto {
  items: RevenueDebtItemDto[];
  pagination: PaginationMeta;
}

export interface RevenueStatisticsDto {
  from: string;
  to: string;
  buildingId: string | null;
  debtPeriod: string;
  collectionUnavailable: boolean;
  periods: RevenuePeriodDto[];
  debts: RevenueDebtPageDto | null;
}
