"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { updateTeacherAction } from "@/actions/users/teachers";
import { updateTeacherSchema } from "@/schemas/users/teachers";
import { uploadTeacherProfileImage } from "@/lib/users/teachers/uploadProfileImage";
import type {
  UpdateTeacherInput,
  UpdateTeacherResult,
} from "@/types/users/teachers";

type FieldErrors = Partial<Record<keyof UpdateTeacherInput, string>>;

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
}): FieldErrors => {
  return Object.fromEntries(
    Object.entries(errors.fieldErrors).map(([key, value]) => [
      key,
      value?.[0] ?? "Invalid value",
    ]),
  ) as FieldErrors;
};

export function useUpdateTeacher() {
  const [isUploading, setIsUploading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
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
    mutationFn: async (payload: UpdateTeacherInput) => {
      const result = await updateTeacherAction(payload);
      if (!result.success) {
        const error = new Error(result.message);
        if (result.fieldErrors) {
          (error as Error & { fieldErrors?: FieldErrors }).fieldErrors =
            result.fieldErrors;
        }
        throw error;
      }
      return result;
    },
    onSuccess: (result) => {
      setErrors({});
      queryClient.invalidateQueries({ queryKey: ["teachers"] });
      queryClient.invalidateQueries({
        queryKey: ["teacher-detail", result.teacherId],
      });
      setToast({
        show: true,
        title: "Teacher updated",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      const fieldErrors = (error as Error & { fieldErrors?: FieldErrors })
        .fieldErrors;

      if (fieldErrors) {
        setErrors(fieldErrors);
      }

      setToast({
        show: true,
        title: "Update failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to update teacher account.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: UpdateTeacherInput,
    photoFile?: File | null,
  ): Promise<UpdateTeacherResult | null> => {
    const parsed = updateTeacherSchema.safeParse(payload);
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

    let photoPath = parsed.data.photoPath;
    if (photoFile) {
      try {
        setIsUploading(true);
        photoPath = await uploadTeacherProfileImage(photoFile);
      } catch (error) {
        setToast({
          show: true,
          title: "Upload failed",
          message:
            error instanceof Error
              ? error.message
              : "Failed to upload profile image.",
          variant: "error",
        });
        return null;
      } finally {
        setIsUploading(false);
      }
    }

    setErrors({});
    try {
      return await mutation.mutateAsync({
        ...parsed.data,
        photoPath,
      });
    } catch {
      return null;
    }
  };

  return {
    isSubmitting: mutation.isPending || isUploading,
    errors,
    toast,
    submit,
    closeToast,
  };
}
