import type { RevenueStatisticsParams } from '../types/landlord-revenue.dto';

export const RevenuePeriodRangePreset = {
  LAST_3_MONTHS: 3,
  LAST_6_MONTHS: 6,
  LAST_12_MONTHS: 12,
} as const;

export type RevenuePeriodRangePreset = (typeof RevenuePeriodRangePreset)[keyof typeof RevenuePeriodRangePreset];

export const REVENUE_PERIOD_PRESET_VALUES: readonly RevenuePeriodRangePreset[] = [
  RevenuePeriodRangePreset.LAST_3_MONTHS,
  RevenuePeriodRangePreset.LAST_6_MONTHS,
  RevenuePeriodRangePreset.LAST_12_MONTHS,
];

export const DEFAULT_REVENUE_RANGE_MONTHS: RevenuePeriodRangePreset = RevenuePeriodRangePreset.LAST_6_MONTHS;

export const DEFAULT_REVENUE_DEBT_PAGE_SIZE = 10;

export const ALL_BUILDINGS_FILTER_VALUE = '';

export const LANDLORD_REVENUE_QUERY_KEYS = {
  ALL: ['landlord-dashboard', 'revenue'] as const,
  STATISTICS: (params?: RevenueStatisticsParams) =>
    [...LANDLORD_REVENUE_QUERY_KEYS.ALL, 'statistics', params ?? {}] as const,
};
