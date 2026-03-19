"use client";

import { useQuery } from "@tanstack/react-query";
import { getSubjectStatisticsAction } from "@/actions/subjects";

export function useSubjectStatistics(subjectId: string | undefined) {
  return useQuery({
    queryKey: ["subject-statistics", subjectId],
    queryFn: async () => {
      if (!subjectId) {
        throw new Error("Subject ID is required.");
      }
      const result = await getSubjectStatisticsAction({ subjectId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(subjectId),
    staleTime: 60_000,
  });
}
