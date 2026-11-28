import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNotify } from '@/lib/notifications/use-notify';
import { paymentAccountApi } from '../api/payment-account.api';
import { paymentAccountSchema, type PaymentAccountFormData } from '../forms/payment-account.schema';

const ACCOUNT_KEY = ['payment', 'receiving-account'] as const;

export const usePaymentAccount = () => {
  const { t } = useTranslation('users');
  const notify = useNotify();
  const client = useQueryClient();
  const accountQuery = useQuery({ queryKey: ACCOUNT_KEY, queryFn: paymentAccountApi.get, retry: false });
  const form = useForm<PaymentAccountFormData>({
    resolver: zodResolver(paymentAccountSchema),
    defaultValues: { bankCode: '', accountNumber: '' },
  });
  const account = accountQuery.data;

  useEffect(() => {
    if (account) form.reset({ bankCode: account.bankCode, accountNumber: account.accountNumber });
  }, [account, form]);

  const mutation = useMutation({
    mutationFn: paymentAccountApi.configure,
    onSuccess: (configured) => {
      client.setQueryData(ACCOUNT_KEY, configured);
      form.reset({ bankCode: configured.bankCode, accountNumber: configured.accountNumber });
      notify.success(t('paymentAccount.saved'));
    },
  });

  return {
    account,
    form,
    isLoading: accountQuery.isLoading,
    isSubmitting: mutation.isPending,
    onSubmit: form.handleSubmit((values) => mutation.mutate(values)),
  };
};
