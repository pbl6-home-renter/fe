import type { RevenuePeriodDto } from '../types/landlord-revenue.dto';

export const REVENUE_PERIOD_PATTERN = /^(?!0000)[0-9]{4}-(0[1-9]|1[0-2])$/;
export const MAX_REVENUE_RANGE_MONTHS = 24;

export interface RevenuePeriodSummary {
  totalInvoices: number;
  totalIssued: string;
  totalCollected: string | null;
  totalOutstanding: string | null;
  underpaidInvoiceCount: number | null;
  collectionRatePct: number | null;
}

/** Formats current month as YYYY-MM in Vietnam timezone to match backend RevenuePeriodRange. */
export const getCurrentRevenuePeriod = (now: Date = new Date()): string => {
  const parts = new Intl.DateTimeFormat('en', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
  }).formatToParts(now);

  const year = parts.find((part) => part.type === 'year')?.value ?? String(now.getFullYear());
  const month = parts.find((part) => part.type === 'month')?.value ?? String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

export const isValidRevenuePeriod = (value: string | null | undefined): value is string =>
  typeof value === 'string' && REVENUE_PERIOD_PATTERN.test(value);

export const toPeriodIndex = (period: string): number =>
  Number(period.slice(0, 4)) * 12 + Number(period.slice(5, 7)) - 1;

export const fromPeriodIndex = (index: number): string =>
  `${String(Math.floor(index / 12)).padStart(4, '0')}-${String((index % 12) + 1).padStart(2, '0')}`;

export const shiftRevenuePeriod = (period: string, deltaMonths: number): string =>
  fromPeriodIndex(toPeriodIndex(period) + deltaMonths);

export const isValidRevenueRange = (from: string, to: string): boolean => {
  if (!isValidRevenuePeriod(from) || !isValidRevenuePeriod(to)) return false;
  const diff = toPeriodIndex(to) - toPeriodIndex(from);
  return diff >= 0 && diff < MAX_REVENUE_RANGE_MONTHS;
};

export const isPeriodWithinRange = (period: string, from: string, to: string): boolean => {
  if (!isValidRevenuePeriod(period) || !isValidRevenueRange(from, to)) return false;
  const idx = toPeriodIndex(period);
  return idx >= toPeriodIndex(from) && idx <= toPeriodIndex(to);
};

export const buildRevenuePeriodRange = (monthsCount: number, now?: Date): { from: string; to: string } => {
  const clamped = Math.min(MAX_REVENUE_RANGE_MONTHS, Math.max(1, monthsCount));
  const to = getCurrentRevenuePeriod(now);
  const from = shiftRevenuePeriod(to, -(clamped - 1));
  return { from, to };
};

export const parseVndAmount = (value: string | null | undefined): number => {
  if (!value) return 0;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toBigIntVnd = (value: string | null | undefined): bigint => {
  if (!value || !/^[0-9]+$/.test(value)) return 0n;
  return BigInt(value);
};

export const summarizeRevenuePeriods = (
  periods: readonly RevenuePeriodDto[],
  collectionUnavailable: boolean,
): RevenuePeriodSummary => {
  let totalInvoices = 0;
  let totalIssued = 0n;
  let totalCollected = 0n;
  let totalOutstanding = 0n;
  let underpaidInvoiceCount = 0;

  for (const item of periods) {
    totalInvoices += item.invoiceCount;
    totalIssued += toBigIntVnd(item.issuedTotal);

    if (!collectionUnavailable) {
      totalCollected += toBigIntVnd(item.netCollectedAmount ?? item.collectedAmount);
      totalOutstanding += toBigIntVnd(item.outstandingAmount);
      underpaidInvoiceCount += (item.unpaidCount ?? 0) + (item.partialCount ?? 0);
    }
  }

  const issuedNum = Number(totalIssued);
  const collectedNum = Number(totalCollected);
  const collectionRatePct =
    collectionUnavailable || issuedNum <= 0 ? null : Math.min(100, Math.round((collectedNum / issuedNum) * 1000) / 10);

  return {
    totalInvoices,
    totalIssued: totalIssued.toString(),
    totalCollected: collectionUnavailable ? null : totalCollected.toString(),
    totalOutstanding: collectionUnavailable ? null : totalOutstanding.toString(),
    underpaidInvoiceCount: collectionUnavailable ? null : underpaidInvoiceCount,
    collectionRatePct,
  };
};

export interface CompactAxisTick {
  value: number;
  unit: 'million' | 'thousand' | 'none';
  displayNumber: string;
}

/** Formats a numeric VND tick into clean rounded axis values (unit label comes from i18n). */
export const formatChartAxisTick = (value: number): CompactAxisTick => {
  if (value >= 1_000_000) {
    const millions = value / 1_000_000;
    const formatted = Number.isInteger(millions) ? String(millions) : millions.toFixed(1).replace(/\.0$/, '');
    return { value, unit: 'million', displayNumber: formatted };
  }
  if (value >= 1_000) {
    const thousands = Math.round(value / 1_000);
    return { value, unit: 'thousand', displayNumber: String(thousands) };
  }
  return { value, unit: 'none', displayNumber: String(Math.round(value)) };
};

export const computeNiceChartMax = (rawMax: number): number => {
  if (rawMax <= 0) return 0;
  const magnitude = 10 ** Math.floor(Math.log10(rawMax));
  const normalized = rawMax / magnitude;
  const niceFactor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
  return niceFactor * magnitude;
};
