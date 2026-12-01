import { useI18n } from '@/i18n';

import { PAYMENT_METHODS, type PaymentMethod } from '../types';
import './PaymentMethodPicker.css';

interface Props {
  value: PaymentMethod;
  onChange: (method: PaymentMethod) => void;
}

export function PaymentMethodPicker({ value, onChange }: Props) {
  const { t } = useI18n();
  return (
    <fieldset className="pay-methods">
      <legend>{t('payment.method')}</legend>
      {PAYMENT_METHODS.map((method) => (
        <label key={method} className={value === method ? 'is-active' : undefined}>
          <input
            type="radio"
            name="payment-method"
            value={method}
            checked={value === method}
            onChange={() => onChange(method)}
          />
          <span className="pay-methods__name">{t(`payment.method.${method}`)}</span>
          <span className="pay-methods__hint">{t(`payment.method.${method}.hint`)}</span>
        </label>
      ))}
    </fieldset>
  );
}
