"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { deleteSubjectAction } from "@/actions/subjects";
import { deleteSubjectSchema } from "@/schemas/subjects";
import type {
  DeleteSubjectInput,
  DeleteSubjectResult,
} from "@/types/subjects";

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

export function useDeleteSubject() {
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
    mutationFn: async (payload: DeleteSubjectInput) => {
      const result = await deleteSubjectAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({
        queryKey: ["subject-detail", result.subjectId],
      });
      setToast({
        show: true,
        title: "Subject deleted",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Delete failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to delete subject.",
        variant: "error",
      });
    },
  });

  const submit = async (
    subjectId: string,
  ): Promise<DeleteSubjectResult | null> => {
    const parsed = deleteSubjectSchema.safeParse({ subjectId });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Subject ID is invalid.",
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
