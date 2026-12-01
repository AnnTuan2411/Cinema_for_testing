import { Reveal } from '@/components/ui';
import { useI18n } from '@/i18n';

import './Steps.css';

const STEPS = [
  { title: 'home.step1.title', body: 'home.step1.body' },
  { title: 'home.step2.title', body: 'home.step2.body' },
  { title: 'home.step3.title', body: 'home.step3.body' },
] as const;

export function Steps() {
  const { t } = useI18n();
  return (
    <section className="container steps">
      <h2 className="steps__title">{t('home.steps.title')}</h2>
      <Reveal stagger="[data-step]">
        <ol className="steps__list">
          {STEPS.map((step, index) => (
            <li key={step.title} data-step>
              <span className="steps__num" aria-hidden="true">
                {String(index + 1).padStart(2, '0')}
              </span>
              <h3>{t(step.title)}</h3>
              <p>{t(step.body)}</p>
            </li>
          ))}
        </ol>
      </Reveal>
    </section>
  );
}
