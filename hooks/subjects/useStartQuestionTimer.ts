"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { startQuestionTimerAction } from "@/actions/subjects/examAttempts";
import type { StartQuestionTimerInput } from "@/types/subjects/exams";

export function useStartQuestionTimer(examId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: StartQuestionTimerInput) => {
      const result = await startQuestionTimerAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["take-exam", examId] });
    },
  });

  const submit = async (questionId: string) => {
    try {
      return await mutation.mutateAsync({ examId, questionId });
    } catch {
      return null;
    }
  };

  return {
    isStarting: mutation.isPending,
    submit,
  };
}
