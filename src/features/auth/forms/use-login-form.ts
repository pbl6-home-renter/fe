import { useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { ROUTES } from '@/config/routes.config';
import { getHomePathByRole } from '@/app/routes/route-utils';
import { consumeSessionExpiredNotice } from '@/lib/api/refresh-token';
import { getFieldError } from '@/lib/form';
import { useNotify } from '@/lib/notifications/use-notify';
import { useLoginMutation } from '../hooks/use-login-mutation';
import { loginSchema, type LoginFormData } from './login.schema';

/** Same-origin path from `?redirect=` (or legacy `?returnUrl=`), ignoring open redirects. */
const useRedirectTarget = () => {
  const [searchParams] = useSearchParams();
  return useMemo(() => {
    const raw = searchParams.get('redirect') || searchParams.get('returnUrl');
    return raw && raw.startsWith('/') && !raw.startsWith('//') ? decodeURIComponent(raw) : null;
  }, [searchParams]);
};

export const useLoginForm = () => {
  const navigate = useNavigate();
  const { t } = useTranslation('auth');
  const notify = useNotify();
  const redirectTarget = useRedirectTarget();
  const loginMutation = useLoginMutation();

  useEffect(() => {
    // Hard reload on refresh failure clears in-memory toasts; replay the notice once on `/login`.
    if (consumeSessionExpiredNotice()) {
      notify.error(t('apiErrors.INVALID_REFRESH_TOKEN'));
    }
  }, [notify, t]);

  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: { identifier: '', password: '', rememberMe: false },
    mode: 'onTouched',
  });
  const { errors } = form.formState;

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const { user, profile } = await loginMutation.mutateAsync({
        ...values,
        identifier: values.identifier.trim(),
      });
      const role = (user || profile)?.role;
      navigate(redirectTarget || (role ? getHomePathByRole(role) : ROUTES.HOME), { replace: true });
    } catch {
      // API errors are shown by the shared interceptor.
    }
  });

  return {
    register: form.register,
    errors: {
      identifier: getFieldError(errors.identifier, t),
      password: getFieldError(errors.password, t),
    },
    isSubmitting: loginMutation.isPending || form.formState.isSubmitting,
    handleSubmit,
  };
};
