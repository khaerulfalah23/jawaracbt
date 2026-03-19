"use client";

import { useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { requestPasswordReset } from "@/lib/auth/password/requestPasswordReset";
import { forgotPasswordSchema } from "@/schemas/auth";
import type {
  ForgotPasswordInput,
  ForgotPasswordResult,
} from "@/types/auth";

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

export function useForgotPassword() {
  const [toast, setToast] = useState<ToastState>(emptyToast);

  useEffect(() => {
    if (!toast.show) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 2200);

    return () => window.clearTimeout(timer);
  }, [toast.show]);

  const closeToast = () => setToast((prev) => ({ ...prev, show: false }));

  const mutation = useMutation({
    mutationFn: async (payload: ForgotPasswordInput) => {
      const result = await requestPasswordReset(payload);
      return result;
    },
    onSuccess: (result) => {
      setToast({
        show: true,
        title: "Reset email sent",
        message: result.message,
        variant: "success",
      });
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Request failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to send reset email.",
        variant: "error",
      });
    },
  });

  const submit = async (
    email: string,
  ): Promise<ForgotPasswordResult | null> => {
    const parsed = forgotPasswordSchema.safeParse({ email });
    if (!parsed.success) {
      setToast({
        show: true,
        title: "Invalid email",
        message: "Please enter a valid email address.",
        variant: "error",
      });
      return null;
    }

    try {
      await mutation.mutateAsync(parsed.data);
      return {
        success: true,
        message:
          "If an account exists for this email, a reset link has been sent.",
      };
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
