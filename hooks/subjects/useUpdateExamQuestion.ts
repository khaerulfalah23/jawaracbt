"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { updateExamQuestionAction } from "@/actions/subjects/examQuestions";
import { updateExamQuestionSchema } from "@/schemas/subjects/examQuestions";
import type {
  UpdateExamQuestionInput,
  UpdateExamQuestionResult,
} from "@/types/subjects/exams";

type FieldErrors = Partial<Record<keyof UpdateExamQuestionInput, string>>;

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

const toFieldErrors = (errors: {
  fieldErrors: Record<string, string[] | undefined>;
}): FieldErrors => {
  return Object.fromEntries(
    Object.entries(errors.fieldErrors).map(([key, value]) => [
      key,
      value?.[0] ?? "Invalid value",
    ]),
  ) as FieldErrors;
};

export function useUpdateExamQuestion(examId: string) {
  const [errors, setErrors] = useState<FieldErrors>({});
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
    mutationFn: async (payload: UpdateExamQuestionInput) => {
      const result = await updateExamQuestionAction(payload);
      if (!result.success) {
        const error = new Error(result.message);
        if (result.fieldErrors) {
          (error as Error & { fieldErrors?: FieldErrors }).fieldErrors =
            result.fieldErrors;
        }
        throw error;
      }
      return result;
    },
    onSuccess: (result) => {
      setErrors({});
      queryClient.invalidateQueries({ queryKey: overviewQueryKey });
      queryClient.invalidateQueries({
        queryKey: ["exam-question-detail", result.questionId],
      });
      setToast({
        show: true,
        title: "Question updated",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      const fieldErrors = (error as Error & { fieldErrors?: FieldErrors })
        .fieldErrors;
      if (fieldErrors) {
        setErrors(fieldErrors);
      }
      setToast({
        show: true,
        title: "Update failed",
        message:
          error instanceof Error ? error.message : "Failed to update question.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: UpdateExamQuestionInput,
  ): Promise<UpdateExamQuestionResult | null> => {
    const parsed = updateExamQuestionSchema.safeParse(payload);
    if (!parsed.success) {
      setErrors(toFieldErrors(parsed.error.flatten()));
      setToast({
        show: true,
        title: "Invalid input",
        message: "Please fix the highlighted fields.",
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
    isSubmitting: mutation.isPending,
    errors,
    toast,
    submit,
    closeToast,
  };
}

