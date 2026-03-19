"use client";

import { useQuery } from "@tanstack/react-query";
import { getExamAnswersAction } from "@/actions/subjects/examAnswers";

export function useExamAnswers(
  examId: string | undefined,
  studentId?: string | null,
) {
  return useQuery({
    queryKey: ["exam-answers", examId, studentId ?? "self"],
    queryFn: async () => {
      if (!examId) {
        throw new Error("Exam ID is required.");
      }
      const result = await getExamAnswersAction({
        examId,
        studentId: studentId ?? undefined,
      });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(examId),
    staleTime: 30_000,
  });
}
