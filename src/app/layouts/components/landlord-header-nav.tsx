import { Link } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils/cn';
import { MOTION_DURATION, MOTION_EASE, MOTION_EXIT_EASE } from '@/lib/motion';
import { useLandlordHeaderNav, type LandlordNavLinkItem } from '../hooks/use-landlord-header-nav';

export interface LandlordHeaderNavProps {
  unreadChatCount?: number;
}

export const LandlordHeaderNav = ({ unreadChatCount = 0 }: LandlordHeaderNavProps) => {
  const {
    operationsLabel,
    leadingItems,
    operationItems,
    trailingItems,
    isOpsOpen,
    isOpsActive,
    opsContainerRef,
    handleOpenOps,
    handleScheduleCloseOps,
    handleCloseOpsImmediately,
    handleToggleOps,
  } = useLandlordHeaderNav(unreadChatCount);

  const renderNavLink = (item: LandlordNavLinkItem) => (
    <Link
      key={item.to}
      to={item.to}
      className={cn(
        'h-full flex items-center relative gap-1.5 px-2 transition-colors shrink-0 whitespace-nowrap',
        item.isActive ? 'text-rentify-primary' : 'text-rentify-text-secondary hover:text-rentify-text-primary',
      )}
    >
      <span>{item.label}</span>
      {item.badge !== undefined && (
        <span className="rounded-full bg-rentify-primary-container text-rentify-primary px-1.5 py-0.5 text-xs font-bold leading-none">
          {item.badge}
        </span>
      )}
      {item.isActive && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rentify-primary rounded-full" />}
    </Link>
  );

  return (
    <nav className="hidden md:flex items-center gap-2 lg:gap-4 xl:gap-6 text-xs lg:text-sm font-semibold h-16">
      {leadingItems.map(renderNavLink)}

      {operationItems.length > 0 && (
        <div
          ref={opsContainerRef}
          className="relative h-full flex items-center"
          onMouseEnter={handleOpenOps}
          onMouseLeave={handleScheduleCloseOps}
        >
          <button
            type="button"
            aria-expanded={isOpsOpen}
            aria-haspopup="true"
            onClick={handleToggleOps}
            className={cn(
              'h-full flex items-center relative gap-1 px-2 transition-colors shrink-0 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary rounded-md',
              isOpsActive || isOpsOpen
                ? 'text-rentify-primary'
                : 'text-rentify-text-secondary hover:text-rentify-text-primary',
            )}
          >
            <span>{operationsLabel}</span>
            <ChevronDown
              className={cn('w-3.5 h-3.5 transition-transform duration-150', isOpsOpen && 'rotate-180')}
              aria-hidden="true"
            />
            {(isOpsActive || isOpsOpen) && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-rentify-primary rounded-full" />
            )}
          </button>

          <AnimatePresence>
            {isOpsOpen && (
              <m.div
                initial={{ opacity: 0, y: 6, scale: 0.98 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  scale: 1,
                  transition: { duration: MOTION_DURATION.menuEnter, ease: MOTION_EASE },
                }}
                exit={{
                  opacity: 0,
                  y: 4,
                  scale: 0.98,
                  transition: { duration: MOTION_DURATION.menuExit, ease: MOTION_EXIT_EASE },
                }}
                className="absolute left-1/2 -translate-x-1/2 top-full pt-2.5 z-50"
              >
                <div className="relative w-[460px] rounded-2xl bg-rentify-surface border border-rentify-divider shadow-modal p-4">
                  <span
                    aria-hidden="true"
                    className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 bg-rentify-surface border-l border-t border-rentify-divider"
                  />

                  <p className="px-1 mb-2.5 text-xs font-bold uppercase tracking-wider text-rentify-text-muted">
                    {operationsLabel}
                  </p>

                  <div className="grid grid-cols-2 gap-2">
                    {operationItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={handleCloseOpsImmediately}
                          className={cn(
                            'group flex items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rentify-primary',
                            item.isActive
                              ? 'border-rentify-primary/40 bg-rentify-primary-container/40 text-rentify-primary shadow-xs'
                              : 'border-rentify-divider/80 bg-rentify-surface text-rentify-text-primary hover:border-rentify-primary/40 hover:bg-rentify-primary-container/25 hover:shadow-xs',
                          )}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={cn(
                                'w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-150',
                                item.isActive
                                  ? 'bg-rentify-primary text-rentify-on-primary'
                                  : 'bg-rentify-background text-rentify-text-secondary group-hover:bg-rentify-primary-container group-hover:text-rentify-primary',
                              )}
                            >
                              <Icon className="w-4 h-4" aria-hidden="true" />
                            </span>
                            <span className="text-sm font-semibold truncate">{item.label}</span>
                          </div>

                          <ChevronRight
                            className={cn(
                              'w-4 h-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5',
                              item.isActive
                                ? 'text-rentify-primary'
                                : 'text-rentify-text-muted group-hover:text-rentify-primary',
                            )}
                            aria-hidden="true"
                          />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {trailingItems.map(renderNavLink)}
    </nav>
  );
};
