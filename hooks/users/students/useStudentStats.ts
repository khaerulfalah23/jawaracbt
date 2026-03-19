"use client";

import { useQuery } from "@tanstack/react-query";

type StudentStatsResponse = {
  totalStudents: number;
  activeStudents: number;
  classesEnrolled: number;
};

export function useStudentStats() {
  return useQuery({
    queryKey: ["students-stats"],
    queryFn: async (): Promise<StudentStatsResponse> => {
      const response = await fetch("/api/students/stats", {
        credentials: "include",
        cache: "no-store",
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string }
          | null;
        throw new Error(payload?.error || "Failed to fetch student stats.");
      }

      const payload = (await response.json()) as { data?: StudentStatsResponse };
      return (
        payload.data ?? {
          totalStudents: 0,
          activeStudents: 0,
          classesEnrolled: 0,
        }
      );
    },
    staleTime: 30_000,
  });
}
