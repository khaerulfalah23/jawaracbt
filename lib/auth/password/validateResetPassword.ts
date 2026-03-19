import type { ResetPasswordErrors, ResetPasswordValues } from "@/types/auth";
import { resetPasswordSchema } from "@/schemas/auth";

export function validateResetPassword(
  values: ResetPasswordValues,
): ResetPasswordErrors {
  const result = resetPasswordSchema.safeParse(values);
  if (result.success) return {};

  const fieldErrors = result.error.flatten().fieldErrors;
  return {
    password: fieldErrors.password?.[0],
    confirmPassword: fieldErrors.confirmPassword?.[0],
  };
}
