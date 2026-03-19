"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import Toast from "@/components/modals/Toast";
import { useResetPassword } from "@/hooks/auth/useResetPassword";
import { createClient } from "@/lib/supabase/client";

export function ResetPasswordClient() {
  const searchParams = useSearchParams();
  const code = searchParams.get("code");
  const hasExchangedRef = useRef(false);
  const { submit, isSubmitting, toast, closeToast } = useResetPassword();

  useEffect(() => {
    if (!code || hasExchangedRef.current) return;
    hasExchangedRef.current = true;

    const supabase = createClient();
    void supabase.auth.exchangeCodeForSession(code);
  }, [code]);

  return (
    <>
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <ResetPasswordForm onSubmit={submit} isSubmitting={isSubmitting} />
    </>
  );
}
