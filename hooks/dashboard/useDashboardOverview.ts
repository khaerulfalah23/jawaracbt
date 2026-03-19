"use client";

import { useQuery } from "@tanstack/react-query";
import { getDashboardOverviewAction } from "@/actions/dashboard/overview";

export function useDashboardOverview() {
  return useQuery({
    queryKey: ["dashboard-overview"],
    queryFn: async () => {
      const result = await getDashboardOverviewAction();
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    staleTime: 60_000,
  });
}
