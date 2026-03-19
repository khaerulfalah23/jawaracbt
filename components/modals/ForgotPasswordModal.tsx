"use client";

import { useEffect, useState } from "react";
import { Mail, X } from "lucide-react";
import Toast from "@/components/modals/Toast";
import { useForgotPassword } from "@/hooks/auth/useForgotPassword";
import { validateForgotPassword } from "@/lib/auth/password/validateForgotPassword";
import type { ForgotPasswordErrors } from "@/types/auth";

type ForgotPasswordModalProps = {
  isOpen: boolean;
  defaultEmail?: string;
  onClose: () => void;
};

export default function ForgotPasswordModal({
  isOpen,
  defaultEmail = "",
  onClose,
}: ForgotPasswordModalProps) {
  const [email, setEmail] = useState(defaultEmail);
  const [errors, setErrors] = useState<ForgotPasswordErrors>({});
  const [isSuccess, setIsSuccess] = useState(false);
  const { submit, isSubmitting, toast, closeToast } = useForgotPassword();

  useEffect(() => {
    if (!isOpen || typeof document === "undefined") {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  const handleClose = () => {
    closeToast();
    onClose();
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateForgotPassword({ email });
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) return;

    const result = await submit(email);
    if (result?.success) {
      setIsSuccess(true);
    }
  };

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      handleClose();
    }
  };

  const modalContent = isSuccess ? (
    <div className="text-center space-y-4">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E9F5FF]">
        <Mail className="h-6 w-6 text-[#0C1C3C]" />
      </div>
      <div>
        <h3 className="text-brand-dark text-lg font-bold">
          Check your inbox
        </h3>
        <p className="text-sm text-gray-600 mt-2">
          If an account exists for <span className="font-semibold">{email}</span>
          , a reset link has been sent.
        </p>
      </div>
      <button
        type="button"
        onClick={handleClose}
        className="cursor-pointer w-full rounded-[12px] border border-[#DCDEDD] px-4 py-2 text-sm font-semibold text-brand-dark hover:border-[#EF3F09] transition-all duration-200"
      >
        Back to login
      </button>
    </div>
  ) : (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="forgot-email"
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
            id="forgot-email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] focus:outline-none transition-all duration-300 font-medium"
            placeholder="Enter your email address"
            required
            aria-invalid={errors.email ? "true" : "false"}
            aria-describedby={errors.email ? "forgot-email-error" : undefined}
          />
        </div>
        {errors.email ? (
          <div className="mt-2">
            <p id="forgot-email-error" className="text-red-600 text-sm">
              {errors.email}
            </p>
          </div>
        ) : null}
      </div>

      <div className="space-y-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="cursor-pointer w-full rounded-[12px] bg-[#0C1C3C] px-4 py-2 text-sm font-semibold text-white hover:brightness-110 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isSubmitting ? "Sending..." : "Send reset link"}
        </button>
        <button
          type="button"
          onClick={handleClose}
          className="cursor-pointer w-full rounded-[12px] border border-[#DCDEDD] px-4 py-2 text-sm font-semibold text-brand-dark hover:border-[#EF3F09] transition-all duration-200"
        >
          Cancel
        </button>
      </div>
    </form>
  );

  if (!isOpen) {
    return (
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
    );
  }

  return (
    <>
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
        role="dialog"
        aria-modal="true"
        onClick={handleBackdropClick}
      >
        <div className="w-full max-w-md rounded-[20px] bg-white p-6 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-brand-dark text-lg font-bold">
                Forgot password
              </h2>
              <p className="text-xs text-gray-500">
                Enter your email and we will send a reset link.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="cursor-pointer w-9 h-9 rounded-full border border-[#DCDEDD] flex items-center justify-center hover:border-[#EF3F09] transition-all duration-200"
              aria-label="Close forgot password modal"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
          {modalContent}
        </div>
      </div>
    </>
  );
}
