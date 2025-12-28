'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { UserManagement } from '@/components/admin/UserManagement';

interface User {
  role: string;
  [key: string]: any;
}

interface UsersPageClientProps {
  users: User[];
}

export default function UsersPageClient({ users }: UsersPageClientProps) {
  const { t } = useLanguage();

  // Calculate stats
  const stats = {
    total: users.length,
    users: users.filter((u) => u.role === 'USER').length,
    businesses: users.filter((u) => u.role === 'BUSINESS').length,
    moderators: users.filter((u) => u.role === 'MODERATOR').length,
    admins: users.filter((u) => u.role === 'ADMIN').length,
  };

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">
        {t('admin.users.title')}
      </h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5 mb-8">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dt className="text-sm font-medium text-gray-500 truncate">
              {t('admin.users.totalUsers')}
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-gray-900">
              {stats.total}
            </dd>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dt className="text-sm font-medium text-gray-500 truncate">
              {t('admin.users.contestants')}
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-blue-600">
              {stats.users}
            </dd>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dt className="text-sm font-medium text-gray-500 truncate">
              {t('admin.users.businesses')}
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-green-600">
              {stats.businesses}
            </dd>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dt className="text-sm font-medium text-gray-500 truncate">
              {t('admin.users.moderators')}
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-purple-600">
              {stats.moderators}
            </dd>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <dt className="text-sm font-medium text-gray-500 truncate">
              {t('admin.users.admins')}
            </dt>
            <dd className="mt-1 text-3xl font-semibold text-red-600">
              {stats.admins}
            </dd>
          </div>
        </div>
      </div>

      {/* User Management Component */}
      <UserManagement users={users as any} />
    </div>
  );
}
