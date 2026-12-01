import { LinkButton } from '@/components/ui';
import { useI18n } from '@/i18n';

export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="container page" style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <p className="eyebrow">404</p>
      <h1 className="page-title">{t('notfound.title')}</h1>
      <p>{t('notfound.body')}</p>
      <LinkButton to="/" variant="ghost">
        {t('nav.home')}
      </LinkButton>
    </div>
  );
}
