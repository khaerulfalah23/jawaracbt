"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { deleteSubjectExamAction } from "@/actions/subjects/exams";
import { deleteSubjectExamSchema } from "@/schemas/subjects/exams";
import type {
  DeleteSubjectExamInput,
  DeleteSubjectExamResult,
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

export function useDeleteSubjectExam(subjectId: string, teacherId?: string | null) {
  const [toast, setToast] = useState<ToastState>(emptyToast);
  const queryClient = useQueryClient();
  const queryKey = ["subject-exams", subjectId, teacherId ?? "all"];

  useEffect(() => {
    if (!toast.show) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [toast.show]);

  const closeToast = () => setToast((prev) => ({ ...prev, show: false }));

  const mutation = useMutation({
    mutationFn: async (payload: DeleteSubjectExamInput) => {
      const result = await deleteSubjectExamAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey });
      setToast({
        show: true,
        title: "Exam deleted",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Delete failed",
        message:
          error instanceof Error ? error.message : "Failed to delete exam.",
        variant: "error",
      });
    },
  });

  const submit = async (
    examId: string,
  ): Promise<DeleteSubjectExamResult | null> => {
    const parsed = deleteSubjectExamSchema.safeParse({ examId });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Exam ID is invalid.",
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
