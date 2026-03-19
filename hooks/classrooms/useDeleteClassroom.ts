"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { deleteClassroomAction } from "@/actions/classrooms";
import { deleteClassroomSchema } from "@/schemas/classrooms";
import type {
  DeleteClassroomInput,
  DeleteClassroomResult,
} from "@/types/classrooms";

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

export function useDeleteClassroom() {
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
    mutationFn: async (payload: DeleteClassroomInput) => {
      const result = await deleteClassroomAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({ queryKey: ["classrooms"] });
      queryClient.invalidateQueries({
        queryKey: ["classroom-detail", result.classroomId],
      });
      setToast({
        show: true,
        title: "Classroom deleted",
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
            : "Failed to delete classroom.",
        variant: "error",
      });
    },
  });

  const submit = async (
    classroomId: string,
  ): Promise<DeleteClassroomResult | null> => {
    const parsed = deleteClassroomSchema.safeParse({ classroomId });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Classroom ID is invalid.",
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
