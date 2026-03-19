"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { createSubjectAction } from "@/actions/subjects";
import { createSubjectSchema } from "@/schemas/subjects";
import { uploadSubjectImage } from "@/lib/subjects/storage/uploadSubjectImage";
import { uploadSubjectContent } from "@/lib/subjects/storage/uploadSubjectContent";
import type {
  CreateSubjectInput,
  CreateSubjectResult,
} from "@/types/subjects";

type FieldErrors = Partial<Record<keyof CreateSubjectInput, string>>;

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

export function useCreateSubject() {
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
    mutationFn: async (payload: CreateSubjectInput) => {
      const result = await createSubjectAction(payload);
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
    onSuccess: () => {
      setErrors({});
      queryClient.invalidateQueries({ queryKey: ["subjects"] });
      setToast({
        show: true,
        title: "Subject created",
        message: "Subject saved successfully.",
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
        title: "Create failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to create subject.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: CreateSubjectInput,
    photoFile?: File | null,
    contentFiles?: File[] | null,
  ): Promise<CreateSubjectResult | null> => {
    const parsed = createSubjectSchema.safeParse(payload);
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
    let contentPaths = parsed.data.contentPaths ?? [];

    if (photoFile || (contentFiles && contentFiles.length > 0)) {
      setIsUploading(true);
    }

    try {
      if (photoFile) {
        photoPath = await uploadSubjectImage(photoFile);
      }
      if (contentFiles && contentFiles.length > 0) {
        if (contentFiles.length > 5) {
          throw new Error("You can upload up to 5 PDF files.");
        }
        const uploaded = [];
        for (const file of contentFiles) {
          uploaded.push(await uploadSubjectContent(file));
        }
        contentPaths = uploaded;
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
