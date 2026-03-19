"use client";

import { useQuery } from "@tanstack/react-query";
import { getTakeExamAction } from "@/actions/subjects/examAttempts";

export function useTakeExam(examId: string | undefined) {
  return useQuery({
    queryKey: ["take-exam", examId],
    queryFn: async () => {
      if (!examId) {
        throw new Error("Exam ID is required.");
      }
      const result = await getTakeExamAction({ examId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(examId),
    staleTime: 30_000,
  });
}
