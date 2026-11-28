import { useTranslation } from 'react-i18next';
import { CreditCard } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { getFieldError } from '@/lib/form';
import { usePaymentAccount } from '../hooks/use-payment-account';

export const PaymentAccountCard = () => {
  const { t } = useTranslation('users');
  const { account, form, isLoading, isSubmitting, onSubmit } = usePaymentAccount();
  const {
    register,
    formState: { errors, isDirty },
  } = form;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base font-semibold text-rentify-text-primary">
          <CreditCard className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
          {t('paymentAccount.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="mb-4 text-sm text-rentify-text-secondary">{t('paymentAccount.description')}</p>
        {account && (
          <p className="mb-4 text-sm text-rentify-text-primary">
            {t('paymentAccount.verified', { bank: account.bankCode, name: account.accountName })}
          </p>
        )}
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField
              label={t('detail.bankCode')}
              htmlFor="payment-bank-code"
              required
              error={getFieldError(errors.bankCode, t)}
            >
              <Input id="payment-bank-code" disabled={isLoading || isSubmitting} {...register('bankCode')} />
            </FormField>
            <FormField
              label={t('detail.accountNumber')}
              htmlFor="payment-account-number"
              required
              error={getFieldError(errors.accountNumber, t)}
            >
              <Input
                id="payment-account-number"
                inputMode="numeric"
                disabled={isLoading || isSubmitting}
                {...register('accountNumber')}
              />
            </FormField>
          </div>
          <Button type="submit" disabled={!isDirty || isLoading || isSubmitting} isLoading={isSubmitting}>
            {t('paymentAccount.verifySave')}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};
