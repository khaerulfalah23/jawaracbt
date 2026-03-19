"use client";

import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { createTopicAction } from "@/actions/topics";
import { createTopicSchema } from "@/schemas/topics";
import { uploadTopicImage } from "@/lib/topics/uploadTopicImage";
import type { CreateTopicInput, CreateTopicResult } from "@/types/topics";

type FieldErrors = Partial<Record<keyof CreateTopicInput, string>>;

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

export function useCreateTopic() {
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
    mutationFn: async (payload: CreateTopicInput) => {
      const result = await createTopicAction(payload);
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
      queryClient.invalidateQueries({ queryKey: ["topics"] });
      setToast({
        show: true,
        title: "Topic created",
        message: "Topic saved successfully.",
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
            : "Failed to create topic.",
        variant: "error",
      });
    },
  });

  const submit = async (
    payload: CreateTopicInput,
    photoFile?: File | null,
  ): Promise<CreateTopicResult | null> => {
    const parsed = createTopicSchema.safeParse(payload);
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
        photoPath = await uploadTopicImage(photoFile);
      } catch (error) {
        setToast({
          show: true,
          title: "Upload failed",
          message:
            error instanceof Error
              ? error.message
              : "Failed to upload topic image.",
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
