"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { completeExamAttemptAction } from "@/actions/subjects/examAttempts";

export function useCompleteExamAttempt(examId: string) {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async () => {
      const result = await completeExamAttemptAction({ examId });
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
        error instanceof Error ? error.message : "Failed to submit exam.",
      );
    },
  });

  const submit = async () => {
    try {
      return await mutation.mutateAsync();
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
