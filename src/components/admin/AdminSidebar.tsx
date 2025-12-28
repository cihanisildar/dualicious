'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import LanguageSwitcherMinimal from '@/components/ui/LanguageSwitcherMinimal';

interface AdminSidebarProps {
  isAdmin: boolean;
}

export default function AdminSidebar({ isAdmin }: AdminSidebarProps) {
  const { t } = useLanguage();
  const pathname = usePathname();

  const isActive = (path: string) => {
    if (path === '/admin') {
      return pathname === '/admin';
    }
    return pathname?.startsWith(path);
  };

  const linkClass = (path: string) => {
    const base = "flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors";
    const active = "text-blue-600 bg-blue-50";
    const inactive = "text-gray-700 hover:text-blue-600 hover:bg-gray-50";
    return `${base} ${isActive(path) ? active : inactive}`;
  };

  return (
    <aside className="w-64 bg-white border-r border-gray-200 fixed left-0 top-0 bottom-0 overflow-y-auto z-40 shadow-lg flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200">
        <Link href="/" className="flex items-center mb-4">
          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-3">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
            </svg>
          </div>
          <span className="text-xl font-bold text-gray-900">Duelicious</span>
        </Link>
        <div className="flex items-center justify-between">
          <LanguageSwitcherMinimal />
          <Link
            href="/contests"
            className="text-xs text-gray-600 hover:text-blue-600 transition-colors"
          >
            {t('admin.nav.backToSite')}
          </Link>
        </div>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-4 overflow-y-auto">
        <nav className="px-4 space-y-1">
          <div className="px-3 py-2 mb-4">
            <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Navigation</h2>
          </div>
        <Link href="/admin" className={linkClass('/admin')}>
          {t('admin.nav.overview')}
        </Link>
        <Link href="/admin/moderation" className={linkClass('/admin/moderation')}>
          {t('admin.nav.moderationQueue')}
        </Link>
        <Link href="/admin/hidden-content" className={linkClass('/admin/hidden-content')}>
          {t('admin.nav.hiddenContent')}
        </Link>
        {isAdmin && (
          <>
            <Link href="/admin/challenge-verification" className={linkClass('/admin/challenge-verification')}>
              {t('admin.nav.challengeVerification')}
            </Link>
            <Link href="/admin/verifications" className={linkClass('/admin/verifications')}>
              {t('admin.nav.businessVerifications')}
            </Link>
            <Link href="/admin/users" className={linkClass('/admin/users')}>
              {t('admin.nav.users')}
            </Link>
          </>
        )}
        </nav>
      </div>
    </aside>
  );
}

