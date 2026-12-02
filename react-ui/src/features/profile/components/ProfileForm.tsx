import { useId, useState, type FormEvent } from 'react';

import { Button, DatePicker, Field, FieldShell, Select } from '@/components/ui';
import { useAuth, type Gender, type User } from '@/features/auth';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';
import { normalizeName, validateFullName } from '@/lib/validation';

import { profileApi } from '../api';
import './Profile.css';

const GENDERS: Gender[] = ['male', 'female', 'other'];

/** PRF-001/002: sửa họ tên, số điện thoại, ngày sinh, giới tính; email chỉ đọc. */
export function ProfileForm({ user }: { user: User }) {
  const { t, tError } = useI18n();
  const { setUser } = useAuth();
  const genderId = useId();
  const birthId = useId();

  const [fullName, setFullName] = useState(user.full_name);
  const [phone, setPhone] = useState(user.phone ?? '');
  const [birthDate, setBirthDate] = useState(user.birth_date ?? '');
  const [gender, setGender] = useState<Gender | ''>(user.gender ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const invalid = validateFullName(fullName);
    if (invalid) return setError(t(invalid));
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const updated = await profileApi.update({
        full_name: normalizeName(fullName),
        phone: phone.trim() || null,
        birth_date: birthDate || null,
        gender: gender || null,
      });
      setUser(updated);
      setSaved(true);
    } catch (e) {
      setError(tError(e instanceof ApiError ? e.code : 'unknown'));
    } finally {
      setBusy(false);
    }
  }

  const today = new Date();
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

  return (
    <form className="pform" onSubmit={submit} noValidate>
      <h2>{t('profile.personal')}</h2>
      <Field
        label={t('auth.email')}
        value={user.email}
        readOnly
        disabled
        hint={t('profile.emailHint')}
      />
      <Field
        label={t('auth.fullName')}
        hint={t('auth.fullNameHint')}
        autoComplete="name"
        required
        maxLength={20}
        value={fullName}
        onChange={(e) => setFullName(e.target.value)}
      />
      <Field
        label={t('profile.phone')}
        hint={t('profile.phoneHint')}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        maxLength={20}
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
      />
      <div className="pform__row">
        <FieldShell label={t('profile.birthDate')} htmlFor={birthId}>
          <DatePicker
            id={birthId}
            value={birthDate}
            onChange={setBirthDate}
            max={todayKey}
            clearable
          />
        </FieldShell>
        <FieldShell label={t('profile.gender')} htmlFor={genderId}>
          <Select
            id={genderId}
            value={gender}
            onValueChange={(v) => setGender(v as Gender | '')}
            options={[
              { value: '', label: t('profile.gender.none') },
              ...GENDERS.map((g) => ({ value: g, label: t(`profile.gender.${g}`) })),
            ]}
          />
        </FieldShell>
      </div>
      {error ? (
        <p className="pform__error" role="alert">
          {error}
        </p>
      ) : null}
      {saved ? (
        <p className="pform__ok" role="status">
          {t('profile.saved')}
        </p>
      ) : null}
      <Button type="submit" disabled={busy || !fullName.trim()}>
        {busy ? t('auth.submitting') : t('common.save')}
      </Button>
    </form>
  );
}
