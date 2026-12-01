import type { HTMLAttributes } from 'react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/lib/utils/cn';

export type SpinnerSize = 'sm' | 'md' | 'lg';
export type SpinnerColor = 'primary' | 'white' | 'neutral' | 'current';

export interface LoadingSpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: SpinnerSize;
  color?: SpinnerColor;
  className?: string;
  label?: string;
}

const sizeClasses: Record<SpinnerSize, string> = {
  sm: 'h-5 w-5',
  md: 'h-8 w-8',
  lg: 'h-20 w-20',
};

const dotSizeClasses: Record<SpinnerSize, string> = {
  sm: 'h-1.5 w-1.5',
  md: 'h-2 w-2',
  lg: 'h-3.5 w-3.5',
};

const colorClasses: Record<SpinnerColor, string> = {
  primary: 'text-rentify-primary',
  white: 'text-white',
  neutral: 'text-rentify-neutral',
  current: 'text-current',
};

const DOT_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315] as const;

export const LoadingSpinner = ({ size = 'md', color = 'primary', className, label, ...props }: LoadingSpinnerProps) => {
  const { t } = useTranslation('common');
  const accessibleLabel = label ?? t('loading');

  return (
    <span
      role="status"
      aria-label={accessibleLabel}
      className={cn(
        'relative inline-flex items-center justify-center shrink-0',
        sizeClasses[size],
        colorClasses[color],
        className,
      )}
      {...props}
    >
      {DOT_ANGLES.map((angle, index) => (
        <span
          key={angle}
          aria-hidden="true"
          className="absolute inset-0 flex justify-center"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <span
            className={cn('ui-dot-spinner rounded-full bg-current', dotSizeClasses[size])}
            style={{ animationDelay: `${-(DOT_ANGLES.length - index) * 0.13}s` }}
          />
        </span>
      ))}
      <span className="sr-only">{accessibleLabel}</span>
    </span>
  );
};
