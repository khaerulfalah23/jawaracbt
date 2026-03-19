"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { deleteTeacherAction } from "@/actions/users/teachers";
import { deleteTeacherSchema } from "@/schemas/users/teachers";
import type {
  DeleteTeacherInput,
  DeleteTeacherResult,
} from "@/types/users/teachers";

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

export function useDeleteTeacher() {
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
    mutationFn: async (payload: DeleteTeacherInput) => {
      const result = await deleteTeacherAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({
        queryKey: ["teacher-detail", result.teacherId],
      });
      setToast({
        show: true,
        title: "Teacher deleted",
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
            : "Failed to delete teacher account.",
        variant: "error",
      });
    },
  });

  const submit = async (
    teacherId: string,
  ): Promise<DeleteTeacherResult | null> => {
    const parsed = deleteTeacherSchema.safeParse({ teacherId });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Teacher ID is invalid.",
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
