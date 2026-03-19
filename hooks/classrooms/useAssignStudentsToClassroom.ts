"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { assignStudentsToClassroomAction } from "@/actions/classrooms";
import { assignStudentsToClassroomSchema } from "@/schemas/classrooms";
import type {
  AssignStudentsToClassroomInput,
  AssignStudentsToClassroomResult,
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

export function useAssignStudentsToClassroom() {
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
    mutationFn: async (payload: AssignStudentsToClassroomInput) => {
      const result = await assignStudentsToClassroomAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ["classroom-student-assignments", result.classroomId],
      });
      queryClient.invalidateQueries({
        queryKey: ["classroom-detail", result.classroomId],
      });
      queryClient.invalidateQueries({ queryKey: ["classrooms"] });
      setToast({
        show: true,
        title: "Students assigned",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Assignment failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to assign students.",
        variant: "error",
      });
    },
  });

  const submit = async (
    classroomId: string,
    studentIds: string[],
  ): Promise<AssignStudentsToClassroomResult | null> => {
    const parsed = assignStudentsToClassroomSchema.safeParse({
      classroomId,
      studentIds,
    });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Select at least one student.",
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
    toast,
    submit,
    closeToast,
  };
}
