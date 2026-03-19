"use client";

import { createPortal } from "react-dom";
import { Check, X, AlertCircle, Info } from "lucide-react";

export type ToastVariant = "success" | "error" | "warning" | "info";

interface ToastProps {
  show: boolean;
  title: string;
  message: string;
  variant?: ToastVariant;
  onClose?: () => void;
  duration?: number;
}

export default function Toast({
  show,
  title,
  message,
  variant = "success",
  onClose,
}: ToastProps) {
  const icons = {
    success: <Check className="h-5 w-5 text-green-600" />,
    error: <X className="h-5 w-5 text-red-600" />,
    warning: <AlertCircle className="h-5 w-5 text-orange-600" />,
    info: <Info className="h-5 w-5 text-blue-600" />,
  };

  const bgColors = {
    success: "bg-green-100",
    error: "bg-red-100",
    warning: "bg-orange-100",
    info: "bg-blue-100",
  };

  if (!show || typeof document === "undefined") return null;

  const content = (
    <div
      className={`fixed z-[100] transition-all duration-300 ${
        show
          ? "translate-y-0 transform opacity-100"
          : "translate-y-20 transform opacity-0"
      }`}
      style={{ top: "1.25rem", right: "1.25rem", left: "auto" }}
    >
      <div className="flex items-center gap-3 rounded-2xl bg-white px-6 py-4 shadow-xl ring-1 ring-black/5">
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-full ${bgColors[variant]}`}
        >
          {icons[variant]}
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-bold text-slate-900">{title}</h4>
          <p className="text-xs text-slate-600">{message}</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="cursor-pointer rounded-full p-1 transition-colors hover:bg-gray-100"
          >
            <X className="h-4 w-4 text-gray-500" />
          </button>
        )}
      </div>
    </div>
  );

  return createPortal(content, document.body);
}
