"use server";

import { dashboardOverviewSchema } from "@/schemas/dashboard/overview";
import { getDashboardOverview } from "@/lib/dashboard/getDashboardOverview";
import { getPermissionsFromHeaders } from "@/lib/auth/permissions/getPermissionsFromHeaders";
import { hasPermission } from "@/lib/auth/permissions/permissions";
import type { GetDashboardOverviewResult } from "@/types/dashboard/overview";

export async function getDashboardOverviewAction(): Promise<GetDashboardOverviewResult> {
  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "dashboard.view")) {
      return {
        success: false,
        message: "You do not have permission to view the dashboard.",
      };
    }

    const data = await getDashboardOverview();
    const parsed = dashboardOverviewSchema.safeParse(data);
    if (!parsed.success) {
      return {
        success: false,
        message: "Failed to validate dashboard data.",
      };
    }

    return {
      success: true,
      data: parsed.data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load dashboard data.";
    return {
      success: false,
      message,
    };
  }
}
