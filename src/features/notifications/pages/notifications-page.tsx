import { Bell, CheckCheck, ChevronRight, Settings2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardButton } from '@/components/ui/card';
import { PageHeader } from '@/components/ui/page-header';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Skeleton } from '@/components/feedback/skeleton';
import { ErrorState } from '@/components/feedback/error-state';
import { NotificationPreferencesDialog } from '../components/notification-preferences-dialog';
import { useNotificationsPage } from '../hooks/use-notifications-page';
import { getNotificationContent } from '../utils/notification-registry';

export const NotificationsPage = () => {
  const { t, i18n } = useTranslation('notifications');
  const { t: tc } = useTranslation('common');
  const page = useNotificationsPage();
  const locale = i18n.language.startsWith('en') ? 'en-US' : 'vi-VN';

  return (
    <div className="mx-auto flex h-full min-h-0 w-full max-w-5xl flex-col gap-5">
      <PageHeader
        title={t('title')}
        actions={
          <>
            <Button variant="outline" size="md" onClick={page.onOpenPreferences}>
              <Settings2 className="h-4 w-4" aria-hidden="true" />
              {t('preferences.button')}
            </Button>
            <Button
              variant="outline"
              size="md"
              disabled={!page.hasUnread || page.isMarkingAllRead}
              isLoading={page.isMarkingAllRead}
              onClick={page.onMarkAllRead}
            >
              <CheckCheck className="h-4 w-4" aria-hidden="true" />
              {t('markAllRead')}
            </Button>
          </>
        }
      />

      <SegmentedControl
        label={t('filters.label')}
        value={page.unreadOnly ? 'unread' : 'all'}
        onChange={(value) => page.onSetUnreadOnly(value === 'unread')}
        size="md"
        options={[
          { value: 'all', label: t('filters.all') },
          { value: 'unread', label: t('filters.unread') },
        ]}
      />

      <section className="min-h-0 flex-1 overflow-y-auto" aria-live="polite">
        {page.query.isLoading ? (
          <div className="space-y-3" role="status" aria-label={t('loading')}>
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-24 w-full rounded-2xl" />
            ))}
          </div>
        ) : page.query.isError && !page.query.data ? (
          <ErrorState
            title={tc('error')}
            message={t('loadError')}
            retryText={t('retry')}
            onRetry={() => void page.query.refetch()}
          />
        ) : page.items.length === 0 ? (
          <Card className="flex flex-col items-center p-10 text-center">
            <Bell className="mb-3 h-9 w-9 text-rentify-neutral" aria-hidden="true" />
            <p className="font-semibold">{t(page.unreadOnly ? 'emptyUnread' : 'empty')}</p>
          </Card>
        ) : (
          <div className="space-y-3">
            {page.items.map((item) => {
              const content = getNotificationContent(item, t);
              const createdAt = new Date(item.createdAt);
              const timeLabel = new Intl.DateTimeFormat(locale, {
                hour: '2-digit',
                minute: '2-digit',
              }).format(createdAt);
              const dateLabel = new Intl.DateTimeFormat(locale, {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
              }).format(createdAt);

              return (
                <CardButton
                  key={item.id}
                  onClick={() => page.onOpenNotification(item)}
                  className={`group flex items-center gap-3.5 p-4 transition-all duration-150 ${
                    item.readAt
                      ? 'bg-rentify-surface hover:bg-rentify-background/80'
                      : 'border-rentify-primary/25 bg-rentify-primary-container/15 hover:border-rentify-primary/40 hover:bg-rentify-primary-container/25'
                  }`}
                >
                  <span
                    className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      item.readAt
                        ? 'bg-rentify-background text-rentify-text-muted'
                        : 'bg-rentify-primary-container text-rentify-primary'
                    }`}
                    aria-hidden="true"
                  >
                    <Bell className="h-4.5 w-4.5" />
                    {!item.readAt && (
                      <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-rentify-primary ring-2 ring-rentify-surface" />
                    )}
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-rentify-text-primary transition-colors group-hover:text-rentify-primary">
                      {content.title}
                    </span>
                    <span className="mt-0.5 block whitespace-pre-wrap text-sm leading-relaxed text-rentify-text-secondary">
                      {content.body}
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-3">
                    <time
                      className="flex flex-col items-end gap-2 text-right tabular-nums leading-none"
                      dateTime={item.createdAt}
                    >
                      <span className="text-xs font-medium text-rentify-text-secondary">{timeLabel}</span>
                      <span className="text-xs text-rentify-text-muted">{dateLabel}</span>
                    </time>
                    <ChevronRight
                      className="hidden h-4 w-4 text-rentify-text-muted/70 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-rentify-primary sm:block"
                      aria-hidden="true"
                    />
                  </span>
                </CardButton>
              );
            })}
            {page.query.hasNextPage && (
              <div className="py-2 text-center">
                <Button
                  variant="outline"
                  size="md"
                  isLoading={page.query.isFetchingNextPage}
                  onClick={() => void page.query.fetchNextPage()}
                >
                  {t('loadMore')}
                </Button>
              </div>
            )}
            {page.query.isFetchNextPageError && (
              <div role="alert" className="space-y-2 py-2 text-center text-sm text-rentify-error">
                <p>{t('loadMoreError')}</p>
                <Button variant="outline" size="sm" onClick={() => void page.query.fetchNextPage()}>
                  {t('retry')}
                </Button>
              </div>
            )}
          </div>
        )}
      </section>
      <NotificationPreferencesDialog open={page.preferencesOpen} onClose={page.onClosePreferences} />
    </div>
  );
};
