import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/features/auth/hooks/use-auth';
import { getHomePathByRole } from '@/app/routes/route-utils';
import { RentifyLogo } from '@/components/ui/rentify-logo';
import { AppFooter } from '@/app/layouts/components/app-footer';
import { ErrorPageIllustration, type ErrorIllustrationVariant } from './error-page-illustration';

export interface ErrorPageShellProps {
  variant: ErrorIllustrationVariant;
  code: string;
  title: string;
  description: string;
  actions: ReactNode;
}

export const ErrorPageShell = ({ variant, code, title, description, actions }: ErrorPageShellProps) => {
  const { role } = useAuth();
  const homePath = getHomePathByRole(role);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-rentify-surface flex flex-col font-sans antialiased text-rentify-text-primary">
      {/* Top Header matching system layout */}
      <header className="relative z-10 h-16 w-full border-b border-rentify-divider bg-rentify-surface/95 backdrop-blur-md shadow-xs shrink-0">
        <div className="h-full w-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <Link
            to={homePath}
            className="inline-flex items-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary"
          >
            <RentifyLogo role={role} size="md" />
          </Link>
        </div>
      </header>

      {/* Main Split Hero */}
      <main className="relative z-10 flex-1 w-full bg-rentify-background/40 flex items-center overflow-hidden">
        {/* Large organic decorative accents to frame the canvas */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-36 left-[20%] h-96 w-[560px] rounded-full bg-rentify-primary-container/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-36 -left-28 h-[420px] w-[420px] rounded-full bg-rentify-primary-container/60"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/4 -right-32 h-80 w-80 rounded-full bg-teal-surface/90"
        />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-10 lg:py-12">
          <div className="w-full grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-10">
            {/* Left column: Single-line Typography & Actions */}
            <div className="lg:col-span-5 order-2 lg:order-1 flex flex-col items-center text-center lg:items-start lg:text-left">
              <h1 className="text-3xl sm:text-5xl lg:text-[44px] xl:text-[52px] font-extrabold tracking-tight text-rentify-text-primary leading-[1.15] sm:whitespace-nowrap">
                {title}
              </h1>

              <p className="mt-5 text-base sm:text-lg leading-relaxed text-rentify-text-secondary lg:whitespace-nowrap">
                {description}
              </p>

              <div className="mt-9 flex w-full sm:w-auto flex-col-reverse sm:flex-row items-center gap-3.5">
                {actions}
              </div>
            </div>

            {/* Right column: Full-scale Expressive Rentify Illustration */}
            <div className="lg:col-span-7 order-1 lg:order-2 flex items-center justify-center lg:justify-end">
              <ErrorPageIllustration variant={variant} code={code} />
            </div>
          </div>
        </div>
      </main>

      {/* Unified System Footer */}
      <AppFooter role={role} className="mt-0" />
    </div>
  );
};
