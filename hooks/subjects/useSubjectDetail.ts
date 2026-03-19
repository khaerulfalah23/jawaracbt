"use client";

import { useQuery } from "@tanstack/react-query";
import { getSubjectDetailAction } from "@/actions/subjects";

export function useSubjectDetail(subjectId: string | undefined) {
  return useQuery({
    queryKey: ["subject-detail", subjectId],
    queryFn: async () => {
      if (!subjectId) {
        throw new Error("Subject ID is required.");
      }
      const result = await getSubjectDetailAction({ subjectId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(subjectId),
    staleTime: 60_000,
  });
}
