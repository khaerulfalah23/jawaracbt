import React from 'react';
import { headers } from 'next/headers';
import { DashboardShell } from '@/components/dashboard/layout/DashboardShell';
import { parsePermissionsHeader } from '@/lib/auth/permissions/permissions';
import { getCurrentUserProfileServer } from '@/lib/users/getCurrentUserProfileServer';
import type { SidebarActive } from '@/components/dashboard/navigation/Sidebar';

type DashboardShellServerProps = Readonly<{
  children: React.ReactNode;
  sidebarActive?: SidebarActive;
}>;

const toRole = (value: string | null) => {
  if (!value) return undefined;
  const normalized = value.toLowerCase();
  if (normalized.includes('teacher')) return 'teacher';
  if (normalized.includes('student')) return 'student';
  if (normalized.includes('manager')) return 'manager';
  return undefined;
};

export default async function DashboardShellServer({
  children,
  sidebarActive,
}: DashboardShellServerProps) {
  const headersList = await headers();
  const roleHeader = headersList.get('x-user-role');
  const permissionsHeader = headersList.get('x-user-permissions');
  const role = toRole(roleHeader);
  const permissions = parsePermissionsHeader(permissionsHeader);
  const profile = await getCurrentUserProfileServer();

  return (
    <DashboardShell
      sidebarActive={sidebarActive}
      userRole={role}
      userPermissions={permissions}
      userProfile={profile}
    >
      {children}
    </DashboardShell>
  );
}
