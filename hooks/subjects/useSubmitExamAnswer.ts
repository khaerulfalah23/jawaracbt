"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { submitExamAnswerAction } from "@/actions/subjects/examAttempts";
import type {
  SubmitExamAnswerInput,
  SubmitExamAnswerResult,
} from "@/types/subjects/exams";

export function useSubmitExamAnswer(examId: string) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: SubmitExamAnswerInput) => {
      const result = await submitExamAnswerAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      setErrorMessage(null);
      queryClient.invalidateQueries({ queryKey: ["take-exam", examId] });
    },
    onError: (error) => {
      setErrorMessage(
        error instanceof Error ? error.message : "Failed to save answer.",
      );
    },
  });

  const submit = async (
    payload: SubmitExamAnswerInput,
  ): Promise<SubmitExamAnswerResult | null> => {
    try {
      return await mutation.mutateAsync(payload);
    } catch {
      return null;
    }
  };

  return {
    isSubmitting: mutation.isPending,
    errorMessage,
    submit,
  };
}
