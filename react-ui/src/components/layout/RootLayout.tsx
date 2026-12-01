import { Outlet } from 'react-router-dom';

import { useI18n } from '@/i18n';

import { Footer } from './Footer';
import { Header } from './Header';
import { PageTransition } from './PageTransition';
import './RootLayout.css';

export function RootLayout() {
  const { t } = useI18n();
  return (
    <div className="shell">
      <a className="skip-link" href="#main-content">
        {t('a11y.skip')}
      </a>
      <Header />
      <main id="main-content" tabIndex={-1} className="shell__main">
        <PageTransition>
          <Outlet />
        </PageTransition>
      </main>
      <Footer />
    </div>
  );
}
