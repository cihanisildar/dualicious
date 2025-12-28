'use client';

import AdminBreadcrumb from './AdminBreadcrumb';

interface AdminContentWrapperProps {
  children: React.ReactNode;
}

export default function AdminContentWrapper({ children }: AdminContentWrapperProps) {
  return (
    <>
      <AdminBreadcrumb />
      {children}
    </>
  );
}

