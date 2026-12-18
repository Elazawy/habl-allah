import { LogIn } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { DirectionalIcon, LocalizedLink } from '../i18n';

export default function AccountLink({ onClick }) {
  const { user, isAdmin, studentProfile } = useAuth();
  const { t } = useTranslation('common');
  const dashboard = isAdmin ? '/admin/quran' : '/quran/student/dashboard';
  const name = isAdmin ? t('nav.admin') : studentProfile?.full_name?.trim() || t('nav.student');
  const label = user ? name : t('nav.studentLogin');

  return (
    <LocalizedLink
      to={user ? dashboard : '/quran/student/login'}
      onClick={onClick}
      title={user ? t('nav.dashboardWithUser', { name }) : label}
      className="group flex min-w-0 min-h-10 items-center gap-2 rounded-lg text-sm font-bold text-(--t-text) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--t-primary)"
    >
      <span
        className="hidden min-[380px]:grid size-9 shrink-0 place-items-center rounded-full border border-(--t-border) bg-(--t-primary-light) text-(--t-primary) transition-colors group-hover:border-(--t-primary)"
        aria-hidden="true"
      >
        {user ? Array.from(name)[0] : <DirectionalIcon icon={LogIn} size={18} />}
      </span>
      <bdi className={user ? 'max-w-36 truncate' : 'text-center text-balance leading-tight'}>
        {label}
      </bdi>
    </LocalizedLink>
  );
}
