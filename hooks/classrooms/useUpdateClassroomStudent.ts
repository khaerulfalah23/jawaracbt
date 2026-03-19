"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { updateClassroomStudentAction } from "@/actions/classrooms";
import { updateClassroomStudentSchema } from "@/schemas/classrooms";
import { uploadStudentReport } from "@/lib/classrooms/storage/uploadStudentReport";
import type {
  UpdateClassroomStudentInput,
  UpdateClassroomStudentResult,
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

type SubmitOptions = {
  reportFile?: File | null;
  clearReport?: boolean;
};

export function useUpdateClassroomStudent() {
  const [toast, setToast] = useState<ToastState>(emptyToast);
  const [isUploading, setIsUploading] = useState(false);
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
    mutationFn: async (payload: UpdateClassroomStudentInput) => {
      const result = await updateClassroomStudentAction(payload);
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
        title: "Student updated",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Update failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to update student.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: UpdateClassroomStudentInput,
    options: SubmitOptions = {},
  ): Promise<UpdateClassroomStudentResult | null> => {
    let reportPath = payload.reportPath;

    if (options.reportFile) {
      setIsUploading(true);
      try {
        reportPath = await uploadStudentReport(
          options.reportFile,
          payload.classroomId,
          payload.studentId,
        );
      } catch (error) {
        setToast({
          show: true,
          title: "Upload failed",
          message:
            error instanceof Error
              ? error.message
              : "Failed to upload student report.",
          variant: "error",
        });
        return null;
      } finally {
        setIsUploading(false);
      }
    } else if (options.clearReport) {
      reportPath = null;
    }

    const parsed = updateClassroomStudentSchema.safeParse({
      ...payload,
      reportPath,
    });

    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid input",
        message: "Please check the student data.",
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
    isSubmitting: mutation.isPending || isUploading,
    toast,
    submit,
    closeToast,
  };
}
