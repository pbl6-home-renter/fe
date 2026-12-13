import { http } from '@/lib/api/http';
import type { RevenueStatisticsDto, RevenueStatisticsParams } from '../types/landlord-revenue.dto';

export const landlordRevenueApi = {
  getStatistics: (params?: RevenueStatisticsParams) =>
    http.get<RevenueStatisticsDto>('/statistics/revenue', { params }),
};
