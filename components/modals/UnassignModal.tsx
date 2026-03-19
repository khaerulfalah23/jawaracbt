"use client";

import { useEffect } from "react";
import type { ReactNode } from "react";
import { UserMinus, X } from "lucide-react";

type UnassignModalProps = {
  isOpen: boolean;
  entityName: string;
  entityLabel?: string;
  title?: string;
  description?: string;
  confirmLabel?: string;
  icon?: ReactNode;
  iconBgClassName?: string;
  isLoading?: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
};

const toTitleCase = (value: string) => {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
};

const UnassignModal = ({
  isOpen,
  entityName,
  entityLabel = "item",
  title,
  description,
  confirmLabel = "Unassign",
  icon,
  iconBgClassName = "bg-orange-100",
  isLoading = false,
  onClose,
  onConfirm,
}: UnassignModalProps) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleBackdropClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) {
      onClose();
    }
  };

  const headerTitle = title ?? `Unassign ${toTitleCase(entityLabel)}`;
  const helperText =
    description ??
    `This action will remove ${entityLabel.toLowerCase()} from classroom.`;

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-[20px] border border-[#DCDEDD] w-full max-w-lg mx-4 overflow-hidden">
        <div className="p-4 border-b border-[#DCDEDD]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={`w-12 h-12 ${iconBgClassName} rounded-[12px] flex items-center justify-center`}
              >
                {icon ?? <UserMinus className="w-6 h-6 text-[#0C1C3C]" />}
              </div>
              <div>
                <h3 className="text-brand-dark text-xl font-bold">
                  {headerTitle}
                </h3>
                <p className="text-brand-dark text-sm font-normal">
                  {helperText}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer w-10 h-10 rounded-full border border-[#DCDEDD] flex items-center justify-center hover:border-[#EF3F09] transition-all duration-200"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        <div className="p-4">
          <p className="text-gray-600 text-base mb-6 text-center">
            Are you sure you want to unassign &quot;
            <span className="font-semibold text-brand-dark">{entityName}</span>
            &quot; from this classroom?
          </p>
          <div className="flex items-center gap-3 justify-center">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="cursor-pointer btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] transition-all duration-300 px-6 py-3"
            >
              <span className="text-brand-dark text-base font-medium">
                Cancel
              </span>
            </button>
            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="cursor-pointer btn-secondary bg-red-600 hover:bg-red-700 rounded-[12px] transition-all duration-300 px-6 py-3 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <span className="text-white text-base font-semibold">
                {isLoading ? "Unassigning..." : confirmLabel}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UnassignModal;
