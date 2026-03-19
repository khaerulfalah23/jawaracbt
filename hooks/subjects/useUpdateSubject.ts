"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { updateSubjectAction } from "@/actions/subjects";
import { updateSubjectSchema } from "@/schemas/subjects";
import { uploadSubjectContent } from "@/lib/subjects/storage/uploadSubjectContent";
import { uploadSubjectImage } from "@/lib/subjects/storage/uploadSubjectImage";
import type {
  UpdateSubjectInput,
  UpdateSubjectResult,
} from "@/types/subjects";

type FieldErrors = Partial<Record<keyof UpdateSubjectInput, string>>;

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

export function useUpdateSubject() {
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
    mutationFn: async (payload: UpdateSubjectInput) => {
      const result = await updateSubjectAction(payload);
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
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      queryClient.invalidateQueries({
        queryKey: ["subject-detail", result.subjectId],
      });
      setToast({
        show: true,
        title: "Subject updated",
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
            : "Failed to update subject.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: UpdateSubjectInput,
    photoFile?: File | null,
    contentFiles?: File[] | null,
  ): Promise<UpdateSubjectResult | null> => {
    const parsed = updateSubjectSchema.safeParse(payload);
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
    let contentPaths = parsed.data.contentPaths;

    if (photoFile || (contentFiles && contentFiles.length > 0)) {
      setIsUploading(true);
    }

    try {
      if (photoFile) {
        photoPath = await uploadSubjectImage(photoFile);
      }
      if (contentFiles && contentFiles.length > 0) {
        const base = contentPaths ?? [];
        if (base.length + contentFiles.length > 5) {
          throw new Error("You can upload up to 5 PDF files.");
        }
        const uploaded = [];
        for (const file of contentFiles) {
          uploaded.push(await uploadSubjectContent(file));
        }
        contentPaths = [...base, ...uploaded];
      }
    } catch (error) {
      setToast({
        show: true,
        title: "Upload failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to upload subject files.",
        variant: "error",
      });
      return null;
    } finally {
      setIsUploading(false);
    }

    setErrors({});
    try {
      return await mutation.mutateAsync({
        ...parsed.data,
        photoPath,
        contentPaths,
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
