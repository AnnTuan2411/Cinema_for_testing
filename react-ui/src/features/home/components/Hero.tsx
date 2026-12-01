import SplitText from '@/components/reactbits/SplitText';
import { LinkButton } from '@/components/ui';
import { useI18n } from '@/i18n';

import { HeroBackdrop } from './HeroBackdrop';
import './Hero.css';

/**
 * Hero là một tấm vé khổ lớn: phần thân bên trái (tiêu đề), cuống vé bên phải (nút hành động),
 * ngăn cách bằng đường răng cưa. Khoảnh khắc chuyển động duy nhất của trang: tiêu đề hiện từng từ khi tải.
 */
export function Hero() {
  const { t } = useI18n();
  return (
    <section className="hero">
      <div className="container">
        <div className="hero__ticket">
          <div className="hero__main">
            <HeroBackdrop />
            <p className="eyebrow">{t('home.eyebrow')}</p>
            <SplitText
              text={t('home.title')}
              tag="h1"
              className="hero__title"
              splitType="words"
              textAlign="left"
              trigger="load"
              delay={90}
              duration={0.9}
            />
            <p className="hero__subtitle">{t('home.subtitle')}</p>
          </div>
          <div className="hero__stub">
            <LinkButton to="/movies">{t('home.cta')}</LinkButton>
          </div>
        </div>
      </div>
    </section>
  );
}
