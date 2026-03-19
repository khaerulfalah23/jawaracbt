"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { createSubjectExamAction } from "@/actions/subjects/exams";
import { createSubjectExamSchema } from "@/schemas/subjects/exams";
import type {
  CreateSubjectExamInput,
  CreateSubjectExamResult,
  SubjectExamFormErrors,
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

const toFieldErrors = (errors: {
  fieldErrors: Record<string, string[] | undefined>;
}): SubjectExamFormErrors => {
  return Object.fromEntries(
    Object.entries(errors.fieldErrors).map(([key, value]) => [
      key,
      value?.[0] ?? "Invalid value",
    ]),
  ) as SubjectExamFormErrors;
};

export function useCreateSubjectExam(subjectId: string) {
  const [errors, setErrors] = useState<SubjectExamFormErrors>({});
  const [toast, setToast] = useState<ToastState>(emptyToast);
  const queryClient = useQueryClient();
  const baseQueryKey = ["subject-exams", subjectId];

  useEffect(() => {
    if (!toast.show) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [toast.show]);

  const closeToast = () => setToast((prev) => ({ ...prev, show: false }));

  const mutation = useMutation({
    mutationFn: async (payload: CreateSubjectExamInput) => {
      const result = await createSubjectExamAction(payload);
      if (!result.success) {
        const error = new Error(result.message);
        if (result.fieldErrors) {
          (error as Error & { fieldErrors?: SubjectExamFormErrors }).fieldErrors =
            result.fieldErrors;
        }
        throw error;
      }
      return result;
    },
    onSuccess: (result) => {
      setErrors({});
      queryClient.invalidateQueries({ queryKey: baseQueryKey });
      setToast({
        show: true,
        title: "Exam created",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      const fieldErrors = (
        error as Error & { fieldErrors?: SubjectExamFormErrors }
      ).fieldErrors;

      if (fieldErrors) {
        setErrors(fieldErrors);
      }

      setToast({
        show: true,
        title: "Create failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to create exam.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: CreateSubjectExamInput,
  ): Promise<CreateSubjectExamResult | null> => {
    const parsed = createSubjectExamSchema.safeParse(payload);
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
