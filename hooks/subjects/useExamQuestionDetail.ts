"use client";

import { useQuery } from "@tanstack/react-query";
import { getExamQuestionDetailAction } from "@/actions/subjects/examQuestions";

export const examQuestionDetailQueryKey = (questionId: string) => [
  "exam-question-detail",
  questionId,
];

export async function fetchExamQuestionDetail(questionId: string) {
  const result = await getExamQuestionDetailAction({ questionId });
  if (!result.success) {
    throw new Error(result.message);
  }
  return result.data;
}

export function useExamQuestionDetail(questionId: string | null) {
  return useQuery({
    queryKey: questionId ? examQuestionDetailQueryKey(questionId) : [],
    queryFn: async () => {
      if (!questionId) {
        throw new Error("Question ID is required.");
      }
      return fetchExamQuestionDetail(questionId);
    },
    enabled: Boolean(questionId),
    staleTime: 60_000,
  });
}

