import { NavLink, useNavigate } from 'react-router-dom';

import { avatarUrl, useAuth } from '@/features/auth';
import { useI18n, type Lang } from '@/i18n';

import { Avatar, Button, LinkButton } from '../ui';
import './Header.css';

const LANGS: Lang[] = ['vi', 'en'];

export function Header() {
  const { t, lang, setLang } = useI18n();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function onLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="header">
      <div className="header__inner container">
        <NavLink to="/" className="header__brand" aria-label={t('brand.name')}>
          <span className="header__mark" aria-hidden="true" />
          {t('brand.name')}
        </NavLink>

        <nav className="header__nav" aria-label={t('a11y.mainNav')}>
          <NavLink to="/" end>
            {t('nav.home')}
          </NavLink>
          <NavLink to="/movies">{t('nav.movies')}</NavLink>
          {/* Admin không đặt vé/mua combo (ADM-016) nên ẩn Menu và Vé của tôi */}
          {user?.role === 'admin' ? null : <NavLink to="/menu">{t('nav.menu')}</NavLink>}
          {user ? (
            user.role === 'admin' ? null : (
              <NavLink to="/tickets">{t('nav.myTickets')}</NavLink>
            )
          ) : (
            <NavLink to="/lookup">{t('nav.lookup')}</NavLink>
          )}
          {user ? <NavLink to="/profile">{t('nav.profile')}</NavLink> : null}
          {user?.role === 'admin' ? <NavLink to="/admin">{t('nav.admin')}</NavLink> : null}
        </nav>

        <div className="header__actions">
          <div className="header__lang" role="group" aria-label={t('nav.language')}>
            {LANGS.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={lang === code}
                className={lang === code ? 'is-active' : undefined}
                onClick={() => setLang(code)}
              >
                {code.toUpperCase()}
              </button>
            ))}
          </div>
          {user ? (
            <>
              <NavLink to="/profile" className="header__me" aria-label={t('nav.profile')}>
                <Avatar name={user.full_name} src={avatarUrl(user)} size="sm" decorative />
                <span className="header__user">{user.full_name}</span>
              </NavLink>
              <Button variant="ghost" size="sm" onClick={() => void onLogout()}>
                {t('nav.logout')}
              </Button>
            </>
          ) : (
            <>
              <LinkButton to="/login" variant="ghost" size="sm">
                {t('nav.login')}
              </LinkButton>
              <LinkButton to="/register" size="sm">
                {t('nav.register')}
              </LinkButton>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
