import { useNavigate } from 'react-router-dom';

import { Button, Dialog } from '@/components/ui';
import { useI18n } from '@/i18n';
import { formatTime } from '@/lib/format';

import type { Showtime } from '../types';

interface GuestChoiceDialogProps {
  showtime: Showtime | null;
  onClose: () => void;
}

/** GST-001: người chưa đăng nhập chọn Đăng nhập hoặc tiếp tục không cần tài khoản. */
export function GuestChoiceDialog({ showtime, onClose }: GuestChoiceDialogProps) {
  const { t, locale } = useI18n();
  const navigate = useNavigate();
  const target = showtime ? `/booking/${showtime.id}` : '/';

  return (
    <Dialog
      open={showtime !== null}
      onClose={onClose}
      title={t('showtimes.dialog.title', {
        time: showtime ? formatTime(showtime.starts_at, locale) : '',
      })}
    >
      <p className="dialog__body">{t('showtimes.dialog.note')}</p>
      <div className="dialog__actions">
        <Button onClick={() => navigate('/login', { state: { from: target } })}>
          {t('showtimes.dialog.login')}
        </Button>
        <Button variant="ghost" onClick={() => navigate(target)}>
          {t('showtimes.dialog.guest')}
        </Button>
      </div>
    </Dialog>
  );
}
