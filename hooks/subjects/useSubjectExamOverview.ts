"use client";

import { useQuery } from "@tanstack/react-query";
import { getSubjectExamOverviewAction } from "@/actions/subjects/exams";

export function useSubjectExamOverview(examId: string | undefined) {
  return useQuery({
    queryKey: ["subject-exam-overview", examId],
    queryFn: async () => {
      if (!examId) {
        throw new Error("Exam ID is required.");
      }
      const result = await getSubjectExamOverviewAction({ examId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(examId),
    staleTime: 60_000,
  });
}
