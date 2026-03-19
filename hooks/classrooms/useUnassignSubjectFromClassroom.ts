"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { unassignSubjectFromClassroomAction } from "@/actions/classrooms";
import { unassignSubjectFromClassroomSchema } from "@/schemas/classrooms";
import type {
  UnassignSubjectFromClassroomInput,
  UnassignSubjectFromClassroomResult,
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

export function useUnassignSubjectFromClassroom() {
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
    mutationFn: async (payload: UnassignSubjectFromClassroomInput) => {
      const result = await unassignSubjectFromClassroomAction(payload);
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
        queryKey: ["classroom-subject-assignments", result.classroomId],
      });
      queryClient.invalidateQueries({ queryKey: ["classrooms"] });
      setToast({
        show: true,
        title: "Subject unassigned",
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
            : "Failed to unassign subject.",
        variant: "error",
      });
    },
  });

  const submit = async (
    classroomId: string,
    subjectId: string,
  ): Promise<UnassignSubjectFromClassroomResult | null> => {
    const parsed = unassignSubjectFromClassroomSchema.safeParse({
      classroomId,
      subjectId,
    });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Subject or classroom ID is invalid.",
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
