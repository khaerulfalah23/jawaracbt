"use client";

import { useQuery } from "@tanstack/react-query";

type TeacherStatsResponse = {
  totalTeachers: number;
  activeTeachers: number;
  subjectsCovered: number;
  recentTeachers: number;
};

export function useTeacherStats() {
  return useQuery({
    queryKey: ["teachers-stats"],
    queryFn: async (): Promise<TeacherStatsResponse> => {
      const response = await fetch("/api/teachers/stats", {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(payload?.error || "Failed to fetch teacher stats.");
      }

      const payload = (await response.json()) as {
        data?: TeacherStatsResponse;
      };
      return (
        payload.data ?? {
          totalTeachers: 0,
          activeTeachers: 0,
          subjectsCovered: 0,
          recentTeachers: 0,
        }
      );
    },
    staleTime: 30_000,
  });
}
