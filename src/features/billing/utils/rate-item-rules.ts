import type { BillingUnit, RateKind, RateStep, RateType } from '../types/billing.dto';
import { FEE_RATE_KINDS, RATE_PRICE_REGEX, UTILITY_RATE_KINDS } from '../constants/billing.constants';

export const isUtilityRateType = (type: RateType): boolean => type === 'electricity' || type === 'water';

export const getAllowedRateKinds = (type: RateType): readonly RateKind[] =>
  isUtilityRateType(type) ? UTILITY_RATE_KINDS : FEE_RATE_KINDS;

export const getDefaultRateKind = (type: RateType): RateKind => (isUtilityRateType(type) ? 'flat' : 'fixed_per_period');

export const getExpectedBillingUnit = (type: RateType, rateKind: RateKind): BillingUnit => {
  switch (rateKind) {
    case 'per_head':
      return 'person';
    case 'per_area_m2':
      return 'm2';
    case 'per_vehicle':
      return 'vehicle';
    case 'fixed_per_period':
      return 'room';
    case 'flat':
    case 'tiered':
      return type === 'electricity' ? 'kwh' : 'm3';
  }
};

export const areRateStepsValid = (steps: readonly RateStep[] | null | undefined): boolean => {
  if (!Array.isArray(steps) || steps.length === 0) return false;

  let previousTo: number | null = null;
  return steps.every((step, index) => {
    const expectedFrom = index === 0 ? 0 : (previousTo ?? -1) + 1;
    const isLast = index === steps.length - 1;
    const isFromValid = Number.isSafeInteger(step.from) && step.from === expectedFrom;
    const isToValid = isLast
      ? step.to === null
      : step.to !== null && Number.isSafeInteger(step.to) && step.to >= step.from;
    const isPriceValid = typeof step.price === 'string' && RATE_PRICE_REGEX.test(step.price.trim());

    previousTo = step.to;
    return isFromValid && isToValid && isPriceValid;
  });
};
