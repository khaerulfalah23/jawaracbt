import type { ForgotPasswordErrors, ForgotPasswordInput } from "@/types/auth";
import { forgotPasswordSchema } from "@/schemas/auth";

export function validateForgotPassword(
  values: ForgotPasswordInput,
): ForgotPasswordErrors {
  const result = forgotPasswordSchema.safeParse(values);
  if (result.success) return {};

  const fieldErrors = result.error.flatten().fieldErrors;
  return {
    email: fieldErrors.email?.[0],
  };
}
