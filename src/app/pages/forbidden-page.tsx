import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Home } from 'lucide-react';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getHomePathByRole } from '@/app/routes/route-utils';
import { Button } from '@/components/ui/button';
import { ErrorPageShell } from './error-page-shell';

export const ForbiddenPage = () => {
  const navigate = useNavigate();
  const { role } = useAuth();
  const { t } = useTranslation('common');

  const homePath = getHomePathByRole(role);

  return (
    <ErrorPageShell
      variant="forbidden"
      code={t('errors.forbidden.code')}
      title={t('errors.forbidden.title')}
      description={t('errors.forbidden.description')}
      actions={
        <>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="w-full sm:w-auto whitespace-nowrap px-7"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{t('errors.forbidden.backPrev')}</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="lg"
            className="w-full sm:w-auto whitespace-nowrap px-7"
            onClick={() => navigate(homePath)}
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>{t('errors.forbidden.backHome')}</span>
          </Button>
        </>
      }
    />
  );
};
