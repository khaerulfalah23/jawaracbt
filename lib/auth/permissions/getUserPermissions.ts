import "server-only";

import { createClient } from "@/lib/supabase/server";

type PermissionRow = {
  permission_name: string | null;
};

export async function getUserPermissions(): Promise<string[]> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return [];
  }

  const { data, error } = await supabase.rpc("get_user_permissions");

  if (error) {
    throw new Error(error.message);
  }

  return (data as PermissionRow[] | null)
    ?.map((row) => row.permission_name)
    .filter((permission): permission is string => Boolean(permission)) ?? [];
}
