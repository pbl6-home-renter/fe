import { useTranslation } from 'react-i18next';
import { CheckCircle2, CreditCard, RotateCcw, ShieldCheck } from 'lucide-react';
import { AlertBanner } from '@/components/feedback/alert-banner';
import { ErrorState } from '@/components/feedback/error-state';
import { Skeleton } from '@/components/feedback/skeleton';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { getFieldError } from '@/lib/form';
import { usePaymentAccountForm } from '../hooks/use-payment-account-form';

export interface PaymentAccountCardProps {
  isLocked?: boolean;
}

export const PaymentAccountCard = ({ isLocked = false }: PaymentAccountCardProps) => {
  const { t } = useTranslation('users');
  const {
    account,
    form,
    isLoading,
    isError,
    isSubmitting,
    submitErrorMessage,
    submitErrorVariant,
    handleReset,
    handleRetry,
    onSubmit,
  } = usePaymentAccountForm({ isLocked });

  const {
    register,
    formState: { errors, isDirty },
  } = form;

  const isFieldDisabled = isLoading || isSubmitting || isLocked;

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base font-semibold text-rentify-text-primary">
            <CreditCard className="h-5 w-5 text-rentify-primary" aria-hidden="true" />
            <span>{t('paymentAccount.title')}</span>
          </CardTitle>
          {!isLoading && !isError && (
            <Badge
              variant={account ? 'success' : 'secondary'}
              leadingIcon={account ? <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> : undefined}
            >
              {account ? t('paymentAccount.verifiedBadge') : t('paymentAccount.unconfiguredBadge')}
            </Badge>
          )}
        </div>
        <CardDescription>{t('paymentAccount.description')}</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5 pt-2">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-16 w-full rounded-xl" />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Skeleton className="h-11 w-full rounded-xl" />
              <Skeleton className="h-11 w-full rounded-xl" />
            </div>
          </div>
        ) : isError ? (
          <ErrorState
            title={t('paymentAccount.loadErrorTitle')}
            message={t('paymentAccount.loadErrorDesc')}
            retryText={t('actions.retry')}
            onRetry={handleRetry}
          />
        ) : (
          <>
            {isLocked && (
              <AlertBanner variant="warning" title={t('paymentAccount.lockedTitle')}>
                <span className="text-sm">{t('paymentAccount.lockedNotice')}</span>
              </AlertBanner>
            )}

            {account ? (
              <div className="rounded-xl border border-rentify-divider bg-rentify-surface-container-low/60 p-4">
                <p className="text-sm font-medium text-rentify-text-primary">
                  {t('paymentAccount.verified', { bank: account.bankCode, name: account.accountName })}
                </p>
                <p className="mt-1 text-sm tabular-nums text-rentify-text-secondary">
                  {t('paymentAccount.verifiedAccountNumber', { accountNumber: account.accountNumber })}
                </p>
              </div>
            ) : (
              <AlertBanner variant="info" title={t('paymentAccount.unconfiguredTitle')}>
                <span className="text-sm">{t('paymentAccount.unconfiguredDesc')}</span>
              </AlertBanner>
            )}

            {submitErrorMessage && (
              <AlertBanner variant={submitErrorVariant} title={t('paymentAccount.verifyErrorTitle')}>
                <span className="text-sm">{submitErrorMessage}</span>
              </AlertBanner>
            )}

            <form onSubmit={onSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  label={t('detail.bankCode')}
                  htmlFor="payment-bank-code"
                  required
                  helperText={t('paymentAccount.bankCodeHint')}
                  error={getFieldError(errors.bankCode, t)}
                >
                  <Input
                    id="payment-bank-code"
                    placeholder={t('paymentAccount.bankCodePlaceholder')}
                    disabled={isFieldDisabled}
                    {...register('bankCode')}
                  />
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
                    placeholder={t('paymentAccount.accountNumberPlaceholder')}
                    disabled={isFieldDisabled}
                    {...register('accountNumber')}
                  />
                </FormField>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-rentify-divider pt-4 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  disabled={!isDirty || isFieldDisabled}
                  className="gap-2"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  <span>{t('profile.actions.discardChanges')}</span>
                </Button>

                <Button
                  type="submit"
                  variant="primary"
                  disabled={!isDirty || isFieldDisabled}
                  isLoading={isSubmitting}
                  className="gap-2"
                >
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  <span>{t('paymentAccount.verifySave')}</span>
                </Button>
              </div>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
};
