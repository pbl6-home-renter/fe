import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MutationHookOptions } from '@/lib/query/types';
import { useAuthStore } from '@/stores/auth-store';
import { paymentAccountApi } from '../api/payment-account.api';
import { PAYMENT_ACCOUNT_QUERY_KEYS } from '../constants/users.constants';
import type {
  ConfigurePaymentReceivingAccountRequestDto,
  PaymentReceivingAccountResponseDto,
} from '../types/payment-account.dto';

export const useConfigureReceivingAccountMutation = (
  options?: MutationHookOptions<PaymentReceivingAccountResponseDto, ConfigurePaymentReceivingAccountRequestDto>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: paymentAccountApi.configureReceivingAccount,
    ...options,
    meta: { globalLoading: true, ...options?.meta },
    onSuccess: (data, variables, onMutateResult, context) => {
      const userId = useAuthStore.getState().user?.id ?? null;
      queryClient.setQueryData(PAYMENT_ACCOUNT_QUERY_KEYS.CURRENT(userId), data);
      void queryClient.invalidateQueries({ queryKey: PAYMENT_ACCOUNT_QUERY_KEYS.ALL });
      return options?.onSuccess?.(data, variables, onMutateResult, context);
    },
  });
};
