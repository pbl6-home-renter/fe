import type { BillingSettingListParams, RateKind, RatePolicyListParams, RateType } from '../types/billing.dto';

export const RATE_POLICY_QUERY_KEYS = {
  ALL: ['rate-policies'] as const,
  LIST: (params?: RatePolicyListParams) => [...RATE_POLICY_QUERY_KEYS.ALL, 'list', params] as const,
  BY_BUILDING: (buildingId: string) => [...RATE_POLICY_QUERY_KEYS.ALL, 'building', buildingId] as const,
  BY_ROOM: (roomId: string) => [...RATE_POLICY_QUERY_KEYS.ALL, 'room', roomId] as const,
};

export const BILLING_SETTING_QUERY_KEYS = {
  ALL: ['billing-settings'] as const,
  LIST: (params?: BillingSettingListParams) => [...BILLING_SETTING_QUERY_KEYS.ALL, 'list', params] as const,
  BY_BUILDING: (buildingId: string) => [...BILLING_SETTING_QUERY_KEYS.ALL, 'building', buildingId] as const,
  BY_ROOM: (roomId: string) => [...BILLING_SETTING_QUERY_KEYS.ALL, 'room', roomId] as const,
};

export const RATE_TYPES: readonly RateType[] = [
  'electricity',
  'water',
  'wifi',
  'cleaning',
  'parking',
  'maintenance',
  'other',
] as const;

export const UTILITY_RATE_KINDS: readonly RateKind[] = ['flat', 'tiered', 'per_head'] as const;

export const FEE_RATE_KINDS: readonly RateKind[] = [
  'fixed_per_period',
  'per_head',
  'per_area_m2',
  'per_vehicle',
] as const;

export const RATE_PRICE_REGEX = /^(0|[1-9]\d*)(\.\d{1,2})?$/;

export const DEFAULT_BILLING_SETTING = {
  paymentDueDay: 5,
  remindDay: 10,
  botEnabled: true,
} as const;
