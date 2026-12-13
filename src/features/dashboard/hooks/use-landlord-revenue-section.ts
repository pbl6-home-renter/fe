import { useCallback, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/config/routes.config';
import type { BuildingMyListItemDto } from '@/features/buildings/types/building.dto';
import type { SelectOption } from '@/components/ui/select-dropdown';
import type { SegmentedOption } from '@/components/ui/segmented-control';
import {
  ALL_BUILDINGS_FILTER_VALUE,
  DEFAULT_REVENUE_DEBT_PAGE_SIZE,
  DEFAULT_REVENUE_RANGE_MONTHS,
  REVENUE_PERIOD_PRESET_VALUES,
  type RevenuePeriodRangePreset,
} from '../constants/landlord-revenue.constants';
import type { RevenueStatisticsParams } from '../types/landlord-revenue.dto';
import {
  buildRevenuePeriodRange,
  getCurrentRevenuePeriod,
  isPeriodWithinRange,
  isValidRevenuePeriod,
  isValidRevenueRange,
  MAX_REVENUE_RANGE_MONTHS,
  shiftRevenuePeriod,
  summarizeRevenuePeriods,
  toPeriodIndex,
} from '../utils/revenue-period.utils';
import { useLandlordRevenueQuery } from './use-landlord-revenue-query';

const URL_KEYS = {
  FROM: 'revFrom',
  TO: 'revTo',
  BUILDING: 'revBuilding',
  DEBT_PERIOD: 'revDebtPeriod',
  DEBT_PAGE: 'revDebtPage',
} as const;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const useLandlordRevenueSection = (buildings: readonly BuildingMyListItemDto[]) => {
  const { t } = useTranslation('dashboard');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

  const defaultRange = useMemo(() => buildRevenuePeriodRange(DEFAULT_REVENUE_RANGE_MONTHS), []);

  const rawFrom = searchParams.get(URL_KEYS.FROM);
  const rawTo = searchParams.get(URL_KEYS.TO);
  const hasValidUrlRange = rawFrom !== null && rawTo !== null && isValidRevenueRange(rawFrom, rawTo);
  const from = hasValidUrlRange ? rawFrom : defaultRange.from;
  const to = hasValidUrlRange ? rawTo : defaultRange.to;

  const rawBuilding = searchParams.get(URL_KEYS.BUILDING) ?? ALL_BUILDINGS_FILTER_VALUE;
  const buildingId = UUID_PATTERN.test(rawBuilding) ? rawBuilding : ALL_BUILDINGS_FILTER_VALUE;

  const rawDebtPeriod = searchParams.get(URL_KEYS.DEBT_PERIOD);
  const selectedDebtPeriod = rawDebtPeriod && isPeriodWithinRange(rawDebtPeriod, from, to) ? rawDebtPeriod : undefined;

  const rawDebtPage = Number(searchParams.get(URL_KEYS.DEBT_PAGE));
  const debtPage = Number.isInteger(rawDebtPage) && rawDebtPage >= 1 ? rawDebtPage : 1;

  const activePreset = useMemo<RevenuePeriodRangePreset | null>(() => {
    const current = getCurrentRevenuePeriod();
    if (to !== current) return null;
    const monthsCount = toPeriodIndex(to) - toPeriodIndex(from) + 1;
    const match = REVENUE_PERIOD_PRESET_VALUES.find((preset) => preset === monthsCount);
    return match ?? null;
  }, [from, to]);

  const queryParams = useMemo<RevenueStatisticsParams>(
    () => ({
      from,
      to,
      buildingId: buildingId || undefined,
      debtPeriod: selectedDebtPeriod,
      debtPage,
      debtPageSize: DEFAULT_REVENUE_DEBT_PAGE_SIZE,
    }),
    [from, to, buildingId, selectedDebtPeriod, debtPage],
  );

  const query = useLandlordRevenueQuery(queryParams);
  const data = query.data;

  const periods = useMemo(() => data?.periods ?? [], [data?.periods]);
  const collectionUnavailable = Boolean(data?.collectionUnavailable);

  const summary = useMemo(
    () => summarizeRevenuePeriods(periods, collectionUnavailable),
    [periods, collectionUnavailable],
  );

  const rangeOptions = useMemo<readonly SegmentedOption<number>[]>(
    () =>
      REVENUE_PERIOD_PRESET_VALUES.map((months) => ({
        value: months,
        label: t('revenue.rangeMonthsOption', { count: months }),
      })),
    [t],
  );

  const buildingOptions = useMemo<readonly SelectOption[]>(
    () => [
      { value: ALL_BUILDINGS_FILTER_VALUE, label: t('revenue.allBuildings') },
      ...buildings.map((building) => ({
        value: building.id,
        label: building.name,
      })),
    ],
    [buildings, t],
  );

  const updateUrlParams = useCallback(
    (updater: (next: URLSearchParams) => void) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          updater(next);
          return next;
        },
        { replace: false },
      );
    },
    [setSearchParams],
  );

  const handlePresetChange = useCallback(
    (nextMonths: number) => {
      if (nextMonths < 1) return;
      const nextRange = buildRevenuePeriodRange(nextMonths);
      updateUrlParams((next) => {
        next.set(URL_KEYS.FROM, nextRange.from);
        next.set(URL_KEYS.TO, nextRange.to);
        next.delete(URL_KEYS.DEBT_PERIOD);
        next.delete(URL_KEYS.DEBT_PAGE);
      });
    },
    [updateUrlParams],
  );

  const handleFromChange = useCallback(
    (nextFrom: string) => {
      if (!isValidRevenuePeriod(nextFrom)) return;
      let nextTo = to;
      if (toPeriodIndex(nextTo) < toPeriodIndex(nextFrom)) {
        nextTo = nextFrom;
      } else if (toPeriodIndex(nextTo) - toPeriodIndex(nextFrom) >= MAX_REVENUE_RANGE_MONTHS) {
        nextTo = shiftRevenuePeriod(nextFrom, MAX_REVENUE_RANGE_MONTHS - 1);
      }
      updateUrlParams((next) => {
        next.set(URL_KEYS.FROM, nextFrom);
        next.set(URL_KEYS.TO, nextTo);
        next.delete(URL_KEYS.DEBT_PERIOD);
        next.delete(URL_KEYS.DEBT_PAGE);
      });
    },
    [to, updateUrlParams],
  );

  const handleToChange = useCallback(
    (nextTo: string) => {
      if (!isValidRevenuePeriod(nextTo)) return;
      let nextFrom = from;
      if (toPeriodIndex(nextTo) < toPeriodIndex(nextFrom)) {
        nextFrom = nextTo;
      } else if (toPeriodIndex(nextTo) - toPeriodIndex(nextFrom) >= MAX_REVENUE_RANGE_MONTHS) {
        nextFrom = shiftRevenuePeriod(nextTo, -(MAX_REVENUE_RANGE_MONTHS - 1));
      }
      updateUrlParams((next) => {
        next.set(URL_KEYS.FROM, nextFrom);
        next.set(URL_KEYS.TO, nextTo);
        next.delete(URL_KEYS.DEBT_PERIOD);
        next.delete(URL_KEYS.DEBT_PAGE);
      });
    },
    [from, updateUrlParams],
  );

  const handleBuildingChange = useCallback(
    (nextBuildingId: string) => {
      updateUrlParams((next) => {
        if (nextBuildingId && UUID_PATTERN.test(nextBuildingId)) {
          next.set(URL_KEYS.BUILDING, nextBuildingId);
        } else {
          next.delete(URL_KEYS.BUILDING);
        }
        next.delete(URL_KEYS.DEBT_PERIOD);
        next.delete(URL_KEYS.DEBT_PAGE);
      });
    },
    [updateUrlParams],
  );

  const handleSelectDebtPeriod = useCallback(
    (period: string) => {
      if (!isPeriodWithinRange(period, from, to)) return;
      updateUrlParams((next) => {
        next.set(URL_KEYS.DEBT_PERIOD, period);
        next.delete(URL_KEYS.DEBT_PAGE);
      });
    },
    [from, to, updateUrlParams],
  );

  const handleDebtPageChange = useCallback(
    (nextPage: number) => {
      updateUrlParams((next) => {
        if (nextPage > 1) {
          next.set(URL_KEYS.DEBT_PAGE, String(nextPage));
        } else {
          next.delete(URL_KEYS.DEBT_PAGE);
        }
      });
    },
    [updateUrlParams],
  );

  const handleOpenInvoice = useCallback(
    (invoiceId: string) => {
      navigate(ROUTES.LANDLORD.INVOICE_DETAIL(invoiceId));
    },
    [navigate],
  );

  const handleRetry = useCallback(() => {
    void query.refetch();
  }, [query]);

  const activeDebtPeriod = data?.debtPeriod ?? selectedDebtPeriod ?? to;
  const hasInvoices = summary.totalInvoices > 0;
  const debtItems = data?.debts?.items ?? [];
  const debtPagination = data?.debts?.pagination ?? null;

  return {
    from,
    to,
    activePreset,
    buildingId,
    rangeOptions,
    buildingOptions,
    periods,
    summary,
    collectionUnavailable,
    hasInvoices,
    activeDebtPeriod,
    debtItems,
    debtPagination,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    handlePresetChange,
    handleFromChange,
    handleToChange,
    handleBuildingChange,
    handleSelectDebtPeriod,
    handleDebtPageChange,
    handleOpenInvoice,
    handleRetry,
  };
};
