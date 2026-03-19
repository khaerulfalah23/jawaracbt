import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { parsePermissionsHeader, hasPermission } from "@/lib/auth/permissions/permissions";

type RequirePermissionOptions = {
  redirectTo?: string;
};

export async function requirePermission(
  permission: string,
  options: RequirePermissionOptions = {},
) {
  const headersList = await headers();
  const permissionsHeader = headersList.get("x-user-permissions");
  const permissions = parsePermissionsHeader(permissionsHeader);

  if (!permissions.length) {
    redirect(options.redirectTo ?? "/login");
  }

  if (!hasPermission(permissions, permission)) {
    redirect(options.redirectTo ?? "/dashboard/overview");
  }
}
