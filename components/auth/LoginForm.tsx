"use client";

import { useState } from "react";
import { Check, Eye, EyeOff, Lock, Mail } from "lucide-react";
import { motion } from "motion/react";
import ForgotPasswordModal from "@/components/modals/ForgotPasswordModal";
import type { LoginErrors, LoginValues } from "@/types/auth";
import { validateLogin } from "@/lib/auth/session/validateLogin";

type LoginFormProps = Readonly<{
  defaultValues?: Partial<LoginValues>;
  onSubmit?: (values: LoginValues) => void | Promise<void>;
  isSubmitting?: boolean;
}>;

export function LoginForm({
  defaultValues,
  onSubmit,
  isSubmitting,
}: LoginFormProps) {
  const [values, setValues] = useState<LoginValues>({
    email: defaultValues?.email ?? "",
    password: defaultValues?.password ?? "",
    remember: defaultValues?.remember ?? false,
  });
  const [errors, setErrors] = useState<LoginErrors>({});
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmittingLocal, setIsSubmittingLocal] = useState(false);
  const [isForgotOpen, setIsForgotOpen] = useState(false);
  const isBusy = isSubmitting ?? isSubmittingLocal;

  const updateValue = <K extends keyof LoginValues>(
    key: K,
    value: LoginValues[K],
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors = validateLogin(values);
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
    <>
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
            htmlFor="email"
            className="block text-gray-900 text-sm font-semibold mb-2"
          >
            Email Address <span className="text-[#EF3F09]">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="email"
              name="email"
              id="email"
              autoComplete="email"
              value={values.email}
              onChange={(e) => updateValue("email", e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] focus:outline-none transition-all duration-300 font-medium"
              placeholder="Enter your email address"
              required
              aria-invalid={errors.email ? "true" : "false"}
              aria-describedby={errors.email ? "email-error" : undefined}
            />
          </div>
          {errors.email ? (
            <div className="mt-2">
              <p id="email-error" className="text-red-600 text-sm">
                {errors.email}
              </p>
            </div>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-gray-900 text-sm font-semibold mb-2"
          >
            Password <span className="text-[#EF3F09]">*</span>
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              id="password"
              autoComplete="current-password"
              value={values.password}
              onChange={(e) => updateValue("password", e.target.value)}
              className="w-full pl-12 pr-12 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] focus:outline-none transition-all duration-300 font-medium"
              placeholder="Enter your password"
              required
              aria-invalid={errors.password ? "true" : "false"}
              aria-describedby={errors.password ? "password-error" : undefined}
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
              <p id="password-error" className="text-red-600 text-sm">
                {errors.password}
              </p>
            </div>
          ) : null}
        </div>

        <div className="flex items-center justify-between">
          <label
            htmlFor="remember"
            className="flex items-center gap-2 cursor-pointer group"
          >
            <span className="relative w-5 h-5 flex items-center justify-center">
              <input
                id="remember"
                type="checkbox"
                checked={values.remember}
                onChange={(e) => updateValue("remember", e.target.checked)}
                className="peer sr-only"
              />
              <span className="absolute inset-0 border-2 rounded-md transition-colors duration-300 peer-checked:bg-[#EF3F09] peer-checked:border-[#EF3F09] peer-focus-visible:ring-2 peer-focus-visible:ring-[#EF3F09] peer-focus-visible:ring-offset-2 group-hover:border-[#EF3F09] border-[#DCDEDD]" />
              <Check className="absolute w-4 h-4 text-white opacity-0 peer-checked:opacity-100 transition-opacity duration-300" />
            </span>
            <span className="text-gray-900 text-sm font-medium select-none">
              Remember me
            </span>
          </label>
          <button
            type="button"
            onClick={() => setIsForgotOpen(true)}
            className="cursor-pointer text-[#EF3F09] text-sm font-medium hover:underline transition-all duration-300"
          >
            Forgot Password?
          </button>
        </div>

        <button
          type="submit"
          disabled={isBusy}
          className="cursor-pointer w-full rounded-[16px] hover:rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] focus:ring-offset-2 transition-all duration-300 px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 shadow-lg disabled:opacity-70 disabled:cursor-not-allowed"
        >
          <span className="text-white text-base font-semibold">
            {isBusy ? "Signing In..." : "Sign In"}
          </span>
        </button>
      </motion.form>
      {isForgotOpen ? (
        <ForgotPasswordModal
          isOpen={isForgotOpen}
          defaultEmail={values.email}
          onClose={() => setIsForgotOpen(false)}
        />
      ) : null}
    </>
  );
}
