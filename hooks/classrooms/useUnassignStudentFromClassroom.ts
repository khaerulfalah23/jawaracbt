"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { unassignStudentFromClassroomAction } from "@/actions/classrooms";
import { unassignStudentFromClassroomSchema } from "@/schemas/classrooms";
import type {
  UnassignStudentFromClassroomInput,
  UnassignStudentFromClassroomResult,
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

export function useUnassignStudentFromClassroom() {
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
    mutationFn: async (payload: UnassignStudentFromClassroomInput) => {
      const result = await unassignStudentFromClassroomAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: (result) => {
      queryClient.invalidateQueries({
        queryKey: ["classroom-detail", result.classroomId],
      });
      queryClient.invalidateQueries({
        queryKey: ["classroom-student-assignments", result.classroomId],
      });
      queryClient.invalidateQueries({ queryKey: ["classrooms"] });
      setToast({
        show: true,
        title: "Student unassigned",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Unassign failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to unassign student.",
        variant: "error",
      });
    },
  });

  const submit = async (
    classroomId: string,
    studentId: string,
  ): Promise<UnassignStudentFromClassroomResult | null> => {
    const parsed = unassignStudentFromClassroomSchema.safeParse({
      classroomId,
      studentId,
    });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Student or classroom ID is invalid.",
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
    isUnassigning: mutation.isPending,
    toast,
    submit,
    closeToast,
  };
}
