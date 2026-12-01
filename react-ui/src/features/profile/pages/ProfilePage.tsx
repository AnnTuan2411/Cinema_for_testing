import { Spinner } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { MembershipSection } from '@/features/membership';
import { useI18n } from '@/i18n';

import { AvatarUploader } from '../components/AvatarUploader';
import { PasswordForm } from '../components/PasswordForm';
import { ProfileForm } from '../components/ProfileForm';
import '../components/Profile.css';

/** PRF-005: hồ sơ + avatar + đổi mật khẩu; thẻ thành viên chỉ cho người dùng thường (MEM-009). */
export default function ProfilePage() {
  const { t } = useI18n();
  const { user } = useAuth();
  if (!user) return <Spinner />;

  return (
    <div className="container page">
      <h1 className="page-title">{t('profile.title')}</h1>
      <div className="profile">
        <div className="profile__col">
          <AvatarUploader user={user} />
          {/* key: khi user đổi (đăng nhập lại) form khởi tạo lại từ dữ liệu mới */}
          <ProfileForm key={user.id} user={user} />
          <PasswordForm />
        </div>
        {user.role === 'user' ? <MembershipSection holderName={user.full_name} /> : null}
      </div>
    </div>
  );
}
