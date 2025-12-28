'use client'

import { useState } from 'react'
import { assignRole } from '@/app/actions/rbac'
import { useRouter } from 'next/navigation'
import { useLanguage } from '@/contexts/LanguageContext'
import type { UserRole, UserWithRole } from '@/types/rbac'

interface UserManagementProps {
  users: UserWithRole[]
}

export function UserManagement({ users }: UserManagementProps) {
  const { t } = useLanguage()
  const [searchTerm, setSearchTerm] = useState('')
  const [roleFilter, setRoleFilter] = useState<UserRole | 'all'>('all')
  const [sortBy, setSortBy] = useState<'name' | 'created' | 'role'>('created')

  // Filter and sort users
  const filteredUsers = users
    .filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesRole = roleFilter === 'all' || user.role === roleFilter
      return matchesSearch && matchesRole
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name)
      if (sortBy === 'role') return a.role.localeCompare(b.role)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="bg-white shadow rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('admin.users.searchUsersLabel')}
            </label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={t('admin.users.searchByPlaceholder')}
              className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
            />
          </div>

          {/* Role Filter */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('admin.users.filterByRole')}
            </label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as UserRole | 'all')}
              className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
            >
              <option value="all">{t('admin.users.allRoles')}</option>
              <option value="USER">{t('admin.users.contestantsUser')}</option>
              <option value="BUSINESS">{t('admin.users.verifiedBusinesses')}</option>
              <option value="MODERATOR">{t('admin.users.roles.moderator')}</option>
              <option value="ADMIN">{t('admin.users.roles.admin')}</option>
            </select>
          </div>

          {/* Sort */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('admin.users.sortBy')}
            </label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'name' | 'created' | 'role')}
              className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
            >
              <option value="created">{t('admin.users.newestFirst')}</option>
              <option value="name">{t('admin.users.nameAZ')}</option>
              <option value="role">{t('admin.users.role')}</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-500">
          {t('admin.users.showingUsers').replace('{count}', filteredUsers.length.toString()).replace('{total}', users.length.toString())}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.users.user')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.users.role')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.users.businessInfo')}
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.users.joined')}
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  {t('admin.users.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <UserRow key={user.id} user={user} />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function UserRow({ user }: { user: UserWithRole }) {
  const router = useRouter()
  const { t } = useLanguage()
  const [isChangingRole, setIsChangingRole] = useState(false)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [newRole, setNewRole] = useState<UserRole>(user.role)
  const [reason, setReason] = useState('')

  const roleColors: Record<UserRole, string> = {
    USER: 'bg-blue-100 text-blue-800',
    BUSINESS: 'bg-green-100 text-green-800',
    MODERATOR: 'bg-purple-100 text-purple-800',
    ADMIN: 'bg-red-100 text-red-800',
  }

  const handleChangeRole = async () => {
    if (newRole === user.role) {
      alert(t('admin.users.pleaseSelectDifferentRole'))
      return
    }

    if (!reason.trim()) {
      alert(t('admin.users.pleaseProvideReasonForRoleChange'))
      return
    }

    if (!confirm(t('admin.users.confirmRoleChange').replace('{name}', user.name).replace('{role}', newRole))) {
      return
    }

    setIsChangingRole(true)
    const result = await assignRole(user.id, newRole, reason)
    setIsChangingRole(false)

    if (result.success) {
      alert(t('admin.users.roleUpdatedSuccessfully'))
      setShowRoleModal(false)
      router.refresh()
    } else {
      alert(`Error: ${result.error}`)
    }
  }

  return (
    <>
      <tr>
        <td className="px-6 py-4 whitespace-nowrap">
          <div className="flex items-center">
            <div className="flex-shrink-0 h-10 w-10">
              {user.avatar ? (
                <img
                  className="h-10 w-10 rounded-full"
                  src={user.avatar}
                  alt={user.name}
                />
              ) : (
                <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center">
                  <span className="text-gray-600 font-medium text-sm">
                    {user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            <div className="ml-4">
              <div className="text-sm font-medium text-gray-900">{user.name}</div>
              <div className="text-sm text-gray-500">{user.email}</div>
            </div>
          </div>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
              roleColors[user.role as UserRole]
            }`}
          >
            {user.role}
          </span>
        </td>
        <td className="px-6 py-4 whitespace-nowrap">
          {user.role === 'BUSINESS' && user.business_verified ? (
            <div className="text-sm">
              <div className="text-gray-900">{user.business_name || 'N/A'}</div>
              <div className="text-gray-500 flex items-center">
                <svg
                  className="h-4 w-4 text-green-500 mr-1"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                    clipRule="evenodd"
                  />
                </svg>
                {t('admin.users.verified')}
              </div>
            </div>
          ) : (
            <span className="text-sm text-gray-400">—</span>
          )}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
          {new Date(user.created_at).toLocaleDateString()}
        </td>
        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
          <button
            onClick={() => setShowRoleModal(true)}
            className="text-blue-600 hover:text-blue-900"
          >
            Change Role
          </button>
        </td>
      </tr>

      {/* Change Role Modal */}
      {showRoleModal && (
        <tr>
          <td colSpan={5}>
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  {t('admin.users.changeRoleFor').replace('{name}', user.name)}
                </h3>

                {/* Current Role */}
                <div className="mb-4">
                  <span className="text-sm text-gray-500">{t('admin.users.currentRole')}</span>
                  <span
                    className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      roleColors[user.role as UserRole]
                    }`}
                  >
                    {user.role}
                  </span>
                </div>

                {/* New Role */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('admin.users.newRole')}:
                  </label>
                  <select
                    value={newRole}
                    onChange={(e) => setNewRole(e.target.value as UserRole)}
                    className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                  >
                    <option value="USER">{t('admin.users.roles.userDesc')}</option>
                    <option value="BUSINESS">{t('admin.users.roles.businessDesc')}</option>
                    <option value="MODERATOR">{t('admin.users.roles.moderatorDesc')}</option>
                    <option value="ADMIN">{t('admin.users.roles.adminDesc')}</option>
                  </select>
                </div>

                {/* Reason */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {t('admin.users.reasonForChange')}:
                  </label>
                  <textarea
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    rows={3}
                    className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                    placeholder={t('admin.users.roleChangePlaceholder')}
                  />
                </div>

                {/* Buttons */}
                <div className="flex space-x-3">
                  <button
                    onClick={handleChangeRole}
                    disabled={isChangingRole || !reason.trim() || newRole === user.role}
                    className="flex-1 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isChangingRole ? t('admin.moderation.processing') : t('admin.users.confirmChange')}
                  </button>
                  <button
                    onClick={() => {
                      setShowRoleModal(false)
                      setNewRole(user.role)
                      setReason('')
                    }}
                    disabled={isChangingRole}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}
