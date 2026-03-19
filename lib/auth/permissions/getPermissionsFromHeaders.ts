import "server-only";

import { headers } from "next/headers";
import { parsePermissionsHeader } from "@/lib/auth/permissions/permissions";

export async function getPermissionsFromHeaders(): Promise<string[]> {
  const headersList = await headers();
  return parsePermissionsHeader(headersList.get("x-user-permissions"));
}
