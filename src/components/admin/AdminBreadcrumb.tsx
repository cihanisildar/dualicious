'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';

export default function AdminBreadcrumb() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const getBreadcrumbLabel = (path: string): string => {
    const routes: Record<string, string> = {
      '/admin': t('admin.nav.overview'),
      '/admin/moderation': t('admin.nav.moderationQueue'),
      '/admin/hidden-content': t('admin.nav.hiddenContent'),
      '/admin/challenge-verification': t('admin.nav.challengeVerification'),
      '/admin/verifications': t('admin.nav.businessVerifications'),
      '/admin/users': t('admin.nav.users'),
    };
    return routes[path] || '';
  };

  const currentLabel = getBreadcrumbLabel(pathname || '');

  // On overview page, show just the current page without link
  if (pathname === '/admin') {
    return (
      <nav className="mb-6" aria-label="Breadcrumb">
        <ol className="flex items-center space-x-2 text-sm">
          <li className="text-gray-900 font-medium" aria-current="page">
            {currentLabel}
          </li>
        </ol>
      </nav>
    );
  }

  return (
    <nav className="mb-6" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2 text-sm">
        <li>
          <Link
            href="/admin"
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            {t('admin.nav.overview')}
          </Link>
        </li>
        <li className="flex items-center">
          <svg
            className="w-4 h-4 text-gray-400 mx-2"
            fill="currentColor"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
              clipRule="evenodd"
            />
          </svg>
        </li>
        <li className="text-gray-900 font-medium" aria-current="page">
          {currentLabel}
        </li>
      </ol>
    </nav>
  );
}

