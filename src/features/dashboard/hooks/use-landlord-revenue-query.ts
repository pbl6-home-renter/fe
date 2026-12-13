import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { QueryHookOptions } from '@/lib/query/types';
import { landlordRevenueApi } from '../api/landlord-revenue.api';
import { LANDLORD_REVENUE_QUERY_KEYS } from '../constants/landlord-revenue.constants';
import type { RevenueStatisticsDto, RevenueStatisticsParams } from '../types/landlord-revenue.dto';

export const useLandlordRevenueQuery = (
  params?: RevenueStatisticsParams,
  options?: QueryHookOptions<RevenueStatisticsDto>,
) => {
  return useQuery({
    queryKey: LANDLORD_REVENUE_QUERY_KEYS.STATISTICS(params),
    queryFn: () => landlordRevenueApi.getStatistics(params),
    placeholderData: keepPreviousData,
    ...options,
  });
};
