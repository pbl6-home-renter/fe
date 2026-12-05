import { useQuery } from '@tanstack/react-query';
import type { QueryHookOptions } from '@/lib/query/types';
import { useAuthStore } from '@/stores/auth-store';
import { paymentAccountApi } from '../api/payment-account.api';
import { PAYMENT_ACCOUNT_QUERY_KEYS } from '../constants/users.constants';
import type { PaymentReceivingAccountResponseDto } from '../types/payment-account.dto';

export const useReceivingAccountQuery = (options?: QueryHookOptions<PaymentReceivingAccountResponseDto | null>) => {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const accessToken = useAuthStore((state) => state.accessToken);

  return useQuery({
    queryKey: PAYMENT_ACCOUNT_QUERY_KEYS.CURRENT(userId),
    queryFn: paymentAccountApi.getReceivingAccount,
    enabled: (isAuthenticated || Boolean(accessToken)) && (options?.enabled ?? true),
    retry: false,
    ...options,
  });
};
