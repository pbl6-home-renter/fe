import { useState, type ReactNode, type HTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';
import { IconButton } from '@/components/ui/icon-button';
import { cn } from '@/lib/utils/cn';

export type AlertVariant = 'success' | 'error' | 'warning' | 'info';

export interface AlertBannerProps extends HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
  action?: ReactNode;
}

const variantConfig: Record<
  AlertVariant,
  {
    container: string;
    iconColor: string;
    Icon: typeof Info;
  }
> = {
  success: {
    container: 'bg-rentify-success/10 border-rentify-success/20 text-rentify-text-primary',
    iconColor: 'text-rentify-success',
    Icon: CheckCircle2,
  },
  error: {
    container: 'bg-rentify-error/10 border-rentify-error/20 text-rentify-error',
    iconColor: 'text-rentify-error',
    Icon: AlertTriangle,
  },
  warning: {
    container: 'bg-rentify-warning/10 border-rentify-warning/20 text-rentify-text-primary',
    iconColor: 'text-rentify-warning',
    Icon: AlertCircle,
  },
  info: {
    container: 'bg-rentify-primary-container/60 border-rentify-divider text-rentify-on-primary-container',
    iconColor: 'text-rentify-primary',
    Icon: Info,
  },
};

export const AlertBanner = ({
  variant = 'info',
  title,
  children,
  dismissible = false,
  onDismiss,
  action,
  className,
  ...props
}: AlertBannerProps) => {
  const { t } = useTranslation('common');
  const [dismissed, setDismissed] = useState(false);
  const config = variantConfig[variant] || variantConfig.info;
  const { Icon, iconColor, container } = config;

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div
      role="alert"
      className={cn('w-full flex items-start gap-3 p-4 rounded-xl border text-left', container, className)}
      {...props}
    >
      <Icon className={cn('w-5 h-5 shrink-0 mt-0.5', iconColor)} aria-hidden="true" />

      <div className="flex-1 flex flex-col gap-0.5 text-sm">
        {title && <span className="font-semibold tracking-tight">{title}</span>}
        <div className="text-sm leading-relaxed opacity-90">{children}</div>
      </div>

      {action && <div className="shrink-0 ml-2">{action}</div>}

      {dismissible && (
        <IconButton
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleDismiss}
          className="text-current opacity-70 hover:opacity-100"
          aria-label={t('closeAlert')}
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </IconButton>
      )}
    </div>
  );
};
