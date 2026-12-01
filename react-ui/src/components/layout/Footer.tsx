import { useI18n } from '@/i18n';

import './Footer.css';

export function Footer() {
  const { t } = useI18n();
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__brand">{t('brand.name')}</p>
        <p>{t('footer.tagline')}</p>
        <p className="footer__demo">{t('footer.demo')}</p>
      </div>
    </footer>
  );
}
