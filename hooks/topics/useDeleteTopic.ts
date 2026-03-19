"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { deleteTopicAction } from "@/actions/topics";
import { deleteTopicSchema } from "@/schemas/topics";
import type { DeleteTopicInput, DeleteTopicResult } from "@/types/topics";

type ToastState = {
  show: boolean;
  title: string;
  message: string;
  variant: ToastVariant;
};

const emptyToast: ToastState = {
  show: false,
  title: "",
  message: "",
  variant: "success",
};

export function useDeleteTopic() {
  const [toast, setToast] = useState<ToastState>(emptyToast);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!toast.show) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [toast.show]);

  const closeToast = () => setToast((prev) => ({ ...prev, show: false }));

  const mutation = useMutation({
    mutationFn: async (payload: DeleteTopicInput) => {
      const result = await deleteTopicAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      queryClient.invalidateQueries({
        queryKey: ["topic-detail", result.topicId],
      });
      setToast({
        show: true,
        title: "Topic deleted",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Delete failed",
        message:
          error instanceof Error ? error.message : "Failed to delete topic.",
        variant: "error",
      });
    },
  });

  const submit = async (
    topicId: string,
  ): Promise<DeleteTopicResult | null> => {
    const parsed = deleteTopicSchema.safeParse({ topicId });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Topic ID is invalid.",
        variant: "error",
      });
      return null;
    }

    try {
      return await mutation.mutateAsync(parsed.data);
    } catch {
      return null;
    }
  };

  return {
    isDeleting: mutation.isPending,
    toast,
    submit,
    closeToast,
  };
}
