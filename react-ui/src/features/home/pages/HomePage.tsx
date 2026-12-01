import { Link } from 'react-router-dom';

import { MovieGrid, useMovies } from '@/features/movies';
import { useI18n } from '@/i18n';

import { Hero } from '../components/Hero';
import { Steps } from '../components/Steps';
import './HomePage.css';

function MovieSection({
  status,
  titleKey,
}: {
  status: 'now_showing' | 'coming_soon';
  titleKey: 'home.nowShowing' | 'home.comingSoon';
}) {
  const { t } = useI18n();
  const query = useMovies({ status });
  return (
    <section className="container home-section">
      <div className="home-section__head">
        <h2>{t(titleKey)}</h2>
        <Link to="/movies" className="home-section__all">
          {t('home.seeAll')}
        </Link>
      </div>
      <MovieGrid
        movies={query.data}
        loading={query.isPending}
        error={query.error}
        onRetry={() => void query.refetch()}
      />
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <MovieSection status="now_showing" titleKey="home.nowShowing" />
      <MovieSection status="coming_soon" titleKey="home.comingSoon" />
      <Steps />
    </>
  );
}
