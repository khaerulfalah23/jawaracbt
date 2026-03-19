"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import type { ToastVariant } from "@/components/modals/Toast";
import { updatePassword } from "@/lib/auth/password/updatePassword";
import type { ResetPasswordValues } from "@/types/auth";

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

const REDIRECT_DELAY_MS = 900;

export function useResetPassword() {
  const router = useRouter();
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
    mutationFn: async (values: ResetPasswordValues) => {
      const result = await updatePassword(values.password);
      return result;
    },
    onSuccess: (result) => {
      setToast({
        show: true,
        title: "Password updated",
        message: result.message,
        variant: "success",
      });

      window.setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, REDIRECT_DELAY_MS);
    },
    onError: (error) => {
      setToast({
        show: true,
        title: "Reset failed",
        message:
          error instanceof Error
            ? error.message
            : "Failed to update password.",
        variant: "error",
      });
    },
  });

  const submit = async (values: ResetPasswordValues) => {
    await mutation.mutateAsync(values);
  };

  return {
    isSubmitting: mutation.isPending,
    toast,
    submit,
    closeToast,
  };
}
