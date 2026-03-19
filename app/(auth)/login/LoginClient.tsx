"use client";

import { LoginForm } from "@/components/auth/LoginForm";
import Toast from "@/components/modals/Toast";
import { useLogin } from "@/hooks/auth/useLogin";

export function LoginClient() {
  const { login, toast, closeToast, isSubmitting } = useLogin();

  return (
    <>
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <LoginForm onSubmit={login} isSubmitting={isSubmitting} />
    </>
  );
}
