import { EmptyState, ErrorState, Spinner } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatVnd } from '@/lib/format';
import { ApiError } from '@/lib/http';

import { RevenueChart } from '../components/charts/RevenueChart';
import { TopMoviesChart } from '../components/charts/TopMoviesChart';
import { useStats } from '../hooks';
import '../components/Admin.css';

export default function AdminDashboardPage() {
  const { t, tError, locale } = useI18n();
  const { data, isPending, error, refetch } = useStats();
  if (isPending) return <Spinner />;
  if (error || !data) {
    return (
      <ErrorState
        message={tError(error instanceof ApiError ? error.code : 'unknown')}
        onRetry={() => void refetch()}
      />
    );
  }
  const items = [
    { label: t('admin.stats.movies'), value: String(data.movies) },
    { label: t('admin.stats.showtimes'), value: String(data.showtimes) },
    { label: t('admin.stats.orders'), value: String(data.paid_orders) },
    { label: t('admin.stats.tickets'), value: String(data.tickets_sold) },
    { label: t('admin.stats.revenue'), value: formatVnd(data.revenue_vnd, locale), wide: true },
  ];
  const hasSales = data.revenue_by_day.some((d) => d.revenue_vnd > 0);

  return (
    <div className="dash">
      <dl className="stats">
        {items.map((item) => (
          <div key={item.label} className={`stats__item${item.wide ? ' stats__item--wide' : ''}`}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="dash__charts">
        <section className="dash__panel dash__panel--main" aria-labelledby="chart-revenue">
          <h2 id="chart-revenue">{t('admin.chart.revenue')}</h2>
          {hasSales ? (
            <RevenueChart points={data.revenue_by_day} />
          ) : (
            <EmptyState>{t('admin.chart.empty')}</EmptyState>
          )}
        </section>

        <section className="dash__panel" aria-labelledby="chart-top">
          <h2 id="chart-top">{t('admin.chart.topMovies')}</h2>
          {data.top_movies.length > 0 ? (
            <TopMoviesChart movies={data.top_movies} />
          ) : (
            <EmptyState>{t('admin.chart.empty')}</EmptyState>
          )}
        </section>
      </div>
    </div>
  );
}
