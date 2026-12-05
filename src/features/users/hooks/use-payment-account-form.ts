import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { getApiErrorMessage } from '@/lib/api/api-messages';
import { getApiErrorCode } from '@/lib/api/errors';
import { useNotify } from '@/lib/notifications/use-notify';
import { paymentAccountSchema, type PaymentAccountFormData } from '../forms/payment-account.schema';
import type { PaymentReceivingAccountResponseDto } from '../types/payment-account.dto';
import { useConfigureReceivingAccountMutation } from './use-configure-receiving-account-mutation';
import { useReceivingAccountQuery } from './use-receiving-account-query';

const DEFAULT_VALUES: PaymentAccountFormData = {
  bankCode: '',
  accountNumber: '',
};

const toFormValues = (account?: PaymentReceivingAccountResponseDto | null): PaymentAccountFormData => ({
  bankCode: account?.bankCode ?? '',
  accountNumber: account?.accountNumber ?? '',
});

export interface UsePaymentAccountFormOptions {
  isLocked?: boolean;
}

export const usePaymentAccountForm = (options?: UsePaymentAccountFormOptions) => {
  const isLocked = options?.isLocked ?? false;
  const { t } = useTranslation('users');
  const notify = useNotify();
  const [submitErrorCode, setSubmitErrorCode] = useState<string | null>(null);

  const { data, isLoading, isError, isSuccess, refetch } = useReceivingAccountQuery();
  const account = data ?? null;

  const form = useForm<PaymentAccountFormData>({
    resolver: zodResolver(paymentAccountSchema),
    defaultValues: DEFAULT_VALUES,
    mode: 'onTouched',
  });

  useEffect(() => {
    if (isSuccess) {
      form.reset(toFormValues(account));
    }
  }, [account, form, isSuccess]);

  const configureMutation = useConfigureReceivingAccountMutation({
    onSuccess: (configured) => {
      setSubmitErrorCode(null);
      form.reset(toFormValues(configured));
    },
    onError: (error) => {
      setSubmitErrorCode(getApiErrorCode(error));
    },
  });

  const handleReset = useCallback(() => {
    setSubmitErrorCode(null);
    form.reset(toFormValues(account));
  }, [account, form]);

  const handleRetry = useCallback(() => {
    void refetch();
  }, [refetch]);

  const onSubmit = form.handleSubmit((values) => {
    if (isLocked) return;

    const payload = {
      bankCode: values.bankCode.trim(),
      accountNumber: values.accountNumber.trim(),
    };

    if (account && payload.bankCode === account.bankCode && payload.accountNumber === account.accountNumber) {
      notify.info(t('profile.messages.noChanges'));
      return;
    }

    setSubmitErrorCode(null);
    configureMutation.mutate(payload);
  });

  const submitErrorMessage = submitErrorCode ? getApiErrorMessage(submitErrorCode) : null;
  const submitErrorVariant: 'warning' | 'error' = submitErrorCode === 'DEPENDENCY_UNAVAILABLE' ? 'warning' : 'error';

  return {
    account,
    form,
    isLoading,
    isError,
    isSubmitting: configureMutation.isPending,
    submitErrorMessage,
    submitErrorVariant,
    handleReset,
    handleRetry,
    onSubmit,
  };
};
