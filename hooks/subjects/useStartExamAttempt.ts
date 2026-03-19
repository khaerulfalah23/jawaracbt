"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { startExamAttemptAction } from "@/actions/subjects/examAttempts";
import type { StartExamAttemptInput } from "@/types/subjects/exams";

export function useStartExamAttempt(examId: string) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: StartExamAttemptInput) => {
      const result = await startExamAttemptAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["take-exam", examId] });
    },
  });

  const submit = async () => {
    try {
      return await mutation.mutateAsync({ examId });
    } catch {
      return null;
    }
  };

  return {
    isStarting: mutation.isPending,
    submit,
  };
}
