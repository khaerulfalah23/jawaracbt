"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { deleteExamQuestionAction } from "@/actions/subjects/examQuestions";
import { deleteExamQuestionSchema } from "@/schemas/subjects/examQuestions";
import type {
  DeleteExamQuestionInput,
  DeleteExamQuestionResult,
} from "@/types/subjects/exams";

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

export function useDeleteExamQuestion(examId: string) {
  const [toast, setToast] = useState<ToastState>(emptyToast);
  const queryClient = useQueryClient();
  const overviewQueryKey = ["subject-exam-overview", examId];

  useEffect(() => {
    if (!toast.show) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [toast.show]);

  const closeToast = () => setToast((prev) => ({ ...prev, show: false }));

  const mutation = useMutation({
    mutationFn: async (payload: DeleteExamQuestionInput) => {
      const parsed = deleteExamQuestionSchema.safeParse(payload);
      if (!parsed.success) {
        throw new Error("Invalid question ID.");
      }

      const result = await deleteExamQuestionAction(parsed.data);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: overviewQueryKey });
      queryClient.removeQueries({
        queryKey: ["exam-question-detail", result.questionId],
      });
      setToast({
        show: true,
        title: "Question deleted",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Delete failed",
        message:
          error instanceof Error ? error.message : "Failed to delete question.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: DeleteExamQuestionInput,
  ): Promise<DeleteExamQuestionResult | null> => {
    try {
      return await mutation.mutateAsync(payload);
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

