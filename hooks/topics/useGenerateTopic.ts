"use client";

import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { generateTopicAction } from "@/actions/ai";
import type { GenerateTopicData, GenerateTopicInput } from "@/types/ai";

export function useGenerateTopic() {
  const [error, setError] = useState<string | null>(null);

  const mutation = useMutation({
    mutationFn: async (payload: GenerateTopicInput) => {
      const result = await generateTopicAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    onSuccess: () => {
      setError(null);
    },
    onError: (err) => {
      setError(
        err instanceof Error ? err.message : "Failed to generate topic.",
      );
    },
  });

  const submit = async (
    payload: GenerateTopicInput,
  ): Promise<GenerateTopicData | null> => {
    try {
      return await mutation.mutateAsync(payload);
    } catch {
      return null;
    }
  };

  const clearError = () => setError(null);

  return {
    isGenerating: mutation.isPending,
    error,
    submit,
    clearError,
  };
}
