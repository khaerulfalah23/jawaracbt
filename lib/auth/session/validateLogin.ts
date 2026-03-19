import type { LoginErrors, LoginValues } from "@/types/auth";
import { loginSchema } from "@/schemas/auth";

export function validateLogin(values: LoginValues): LoginErrors {
  const result = loginSchema.safeParse(values);
  if (result.success) return {};

  const fieldErrors = result.error.flatten().fieldErrors;
  return {
    email: fieldErrors.email?.[0],
    password: fieldErrors.password?.[0],
  };
}
