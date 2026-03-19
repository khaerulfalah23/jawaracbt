"use client";

import { useQuery } from "@tanstack/react-query";
import { getSubjectExamDetailAction } from "@/actions/subjects/exams";

export function useSubjectExamDetail(examId: string | undefined) {
  return useQuery({
    queryKey: ["subject-exam", examId],
    queryFn: async () => {
      if (!examId) {
        throw new Error("Exam ID is required.");
      }
      const result = await getSubjectExamDetailAction({ examId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(examId),
    staleTime: 60_000,
  });
}
