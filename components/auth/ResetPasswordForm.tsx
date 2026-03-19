"use client";

import { useState } from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { motion } from "motion/react";
import type { ResetPasswordErrors, ResetPasswordValues } from "@/types/auth";
import { validateResetPassword } from "@/lib/auth/password/validateResetPassword";

type ResetPasswordFormProps = Readonly<{
  defaultValues?: Partial<ResetPasswordValues>;
  onSubmit?: (values: ResetPasswordValues) => void | Promise<void>;
  isSubmitting?: boolean;
}>;

export function ResetPasswordForm({
  defaultValues,
  onSubmit,
  isSubmitting,
}: ResetPasswordFormProps) {
  const [values, setValues] = useState<ResetPasswordValues>({
    password: defaultValues?.password ?? "",
    confirmPassword: defaultValues?.confirmPassword ?? "",
  });
  const [errors, setErrors] = useState<ResetPasswordErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmittingLocal, setIsSubmittingLocal] = useState(false);
  const isBusy = isSubmitting ?? isSubmittingLocal;

  const updateValue = <K extends keyof ResetPasswordValues>(
    key: K,
    value: ResetPasswordValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validateResetPassword(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const shouldManageLocal = isSubmitting === undefined;

    try {
      if (shouldManageLocal) {
        setIsSubmittingLocal(true);
      }
      await onSubmit?.(values);
    } finally {
      if (shouldManageLocal) {
        setIsSubmittingLocal(false);
      }
    }
  };

  return (
    <motion.form
      className="space-y-6"
      onSubmit={handleSubmit}
      noValidate
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut", delay: 0.05 }}
    >
      <div>
        <label
          htmlFor="new-password"
          className="block text-gray-900 text-sm font-semibold mb-2"
        >
          New Password <span className="text-[#EF3F09]">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type={showPassword ? "text" : "password"}
            name="new-password"
            id="new-password"
            autoComplete="new-password"
            value={values.password}
            onChange={(e) => updateValue("password", e.target.value)}
            className="w-full pl-12 pr-12 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] focus:outline-none transition-all duration-300 font-medium"
            placeholder="Enter a new password"
            required
            aria-invalid={errors.password ? "true" : "false"}
            aria-describedby={errors.password ? "new-password-error" : undefined}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="cursor-pointer absolute inset-y-0 right-0 pr-4 flex items-center"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? (
              <EyeOff className="h-5 w-5 text-gray-400 hover:text-[#EF3F09] transition-colors" />
            ) : (
              <Eye className="h-5 w-5 text-gray-400 hover:text-[#EF3F09] transition-colors" />
            )}
          </button>
        </div>
        {errors.password ? (
          <div className="mt-2">
            <p id="new-password-error" className="text-red-600 text-sm">
              {errors.password}
            </p>
          </div>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="confirm-password"
          className="block text-gray-900 text-sm font-semibold mb-2"
        >
          Confirm Password <span className="text-[#EF3F09]">*</span>
        </label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Lock className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type={showConfirmPassword ? "text" : "password"}
            name="confirm-password"
            id="confirm-password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={(e) => updateValue("confirmPassword", e.target.value)}
            className="w-full pl-12 pr-12 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] focus:outline-none transition-all duration-300 font-medium"
            placeholder="Confirm your new password"
            required
            aria-invalid={errors.confirmPassword ? "true" : "false"}
            aria-describedby={
              errors.confirmPassword ? "confirm-password-error" : undefined
            }
          />
          <button
            type="button"
            onClick={() => setShowConfirmPassword((prev) => !prev)}
            className="cursor-pointer absolute inset-y-0 right-0 pr-4 flex items-center"
            aria-label={
              showConfirmPassword ? "Hide password" : "Show password"
            }
          >
            {showConfirmPassword ? (
              <EyeOff className="h-5 w-5 text-gray-400 hover:text-[#EF3F09] transition-colors" />
            ) : (
              <Eye className="h-5 w-5 text-gray-400 hover:text-[#EF3F09] transition-colors" />
            )}
          </button>
        </div>
        {errors.confirmPassword ? (
          <div className="mt-2">
            <p id="confirm-password-error" className="text-red-600 text-sm">
              {errors.confirmPassword}
            </p>
          </div>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={isBusy}
        className="cursor-pointer w-full rounded-[16px] hover:rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] focus:ring-offset-2 transition-all duration-300 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
      >
        <span className="text-white text-base font-semibold">
          {isBusy ? "Updating..." : "Update Password"}
        </span>
      </button>
    </motion.form>
  );
}
