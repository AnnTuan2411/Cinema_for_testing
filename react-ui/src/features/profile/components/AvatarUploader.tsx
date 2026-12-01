import { useRef, useState, type ChangeEvent } from 'react';

import { Avatar, Button } from '@/components/ui';
import { avatarUrl, useAuth, type User } from '@/features/auth';
import { useI18n } from '@/i18n';
import { ApiError } from '@/lib/http';

import { profileApi } from '../api';
import './Profile.css';

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const AVATAR_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

/** PRF-006: tải/xoá ảnh đại diện. Kiểm tra sơ bộ ở client; máy chủ mới là nơi quyết định. */
export function AvatarUploader({ user }: { user: User }) {
  const { t, tError } = useI18n();
  const { setUser } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<User>) {
    setBusy(true);
    setError(null);
    try {
      setUser(await action());
    } catch (e) {
      setError(tError(e instanceof ApiError ? e.code : 'unknown'));
    } finally {
      setBusy(false);
    }
  }

  function onPick(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ''; // cho phép chọn lại cùng file
    if (!file) return;
    if (!AVATAR_TYPES.includes(file.type)) return setError(t('error.invalid_image'));
    if (file.size > MAX_AVATAR_BYTES) return setError(t('error.avatar_too_large'));
    void run(() => profileApi.uploadAvatar(file));
  }

  return (
    <div className="avatar-uploader">
      <Avatar name={user.full_name} src={avatarUrl(user)} size="lg" />
      <div className="avatar-uploader__body">
        <h2>{t('profile.avatar.title')}</h2>
        <p className="avatar-uploader__hint">{t('profile.avatar.hint')}</p>
        <div className="avatar-uploader__actions">
          <input
            ref={inputRef}
            type="file"
            accept={AVATAR_TYPES.join(',')}
            className="sr-only"
            tabIndex={-1}
            aria-label={t('profile.avatar.upload')}
            onChange={onPick}
          />
          <Button size="sm" disabled={busy} onClick={() => inputRef.current?.click()}>
            {busy ? t('auth.submitting') : t('profile.avatar.upload')}
          </Button>
          {user.avatar_version ? (
            <Button
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => void run(profileApi.removeAvatar)}
            >
              {t('profile.avatar.remove')}
            </Button>
          ) : null}
        </div>
        {error ? (
          <p className="pform__error" role="alert">
            {error}
          </p>
        ) : null}
      </div>
    </div>
  );
}
