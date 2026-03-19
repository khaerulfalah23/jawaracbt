"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { deleteStudentAction } from "@/actions/users/students";
import { deleteStudentSchema } from "@/schemas/users/students";
import type {
  DeleteStudentInput,
  DeleteStudentResult,
} from "@/types/users/students";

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

export function useDeleteStudent() {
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
    mutationFn: async (payload: DeleteStudentInput) => {
      const result = await deleteStudentAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["students"] });
      queryClient.invalidateQueries({
        queryKey: ["student-detail", result.studentId],
      });
      setToast({
        show: true,
        title: "Student deleted",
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
            : "Failed to delete student account.",
        variant: "error",
      });
    },
  });

  const submit = async (
    studentId: string,
  ): Promise<DeleteStudentResult | null> => {
    const parsed = deleteStudentSchema.safeParse({ studentId });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Student ID is invalid.",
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
