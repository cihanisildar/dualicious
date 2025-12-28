import type { Metadata } from "next";
import { redirect } from 'next/navigation'
import { getCurrentUserWithRole } from '@/lib/rbac'
import AdminSidebar from '@/components/admin/AdminSidebar'
import AdminLayoutScript from '@/components/admin/AdminLayoutScript'
import AdminContentWrapper from '@/components/admin/AdminContentWrapper'
import "../globals.css";

export const metadata: Metadata = {
  title: "Admin Dashboard - Duelicious",
  description: "Admin dashboard for Duelicious platform management",
};

export default async function AdminRootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Check if user is admin or moderator
  const { user } = await getCurrentUserWithRole()

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MODERATOR')) {
    redirect('/auth/signin')
  }

  const isAdmin = user.role === 'ADMIN'

  return (
    <>
      <AdminLayoutScript />
      <div className="min-h-screen bg-gray-50">
        <AdminSidebar isAdmin={isAdmin} />

        {/* Main Content */}
        <main className="ml-64">
          <div className="p-6">
            <AdminContentWrapper>
              {children}
            </AdminContentWrapper>
          </div>
        </main>
      </div>
    </>
  );
}