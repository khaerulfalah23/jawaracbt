import { createClient } from "@/lib/supabase/client";
import type { ForgotPasswordInput } from "@/types/auth";

type RequestPasswordResetResult = {
  message: string;
};

export async function requestPasswordReset({
  email,
}: ForgotPasswordInput): Promise<RequestPasswordResetResult> {
  const supabase = createClient();
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/reset-password`
      : undefined;
  const { error } = await supabase.auth.resetPasswordForEmail(
    email,
    redirectTo ? { redirectTo } : undefined,
  );

  if (error) {
    throw error;
  }

  return {
    message:
      "If an account exists for this email, a reset link has been sent.",
  };
}
