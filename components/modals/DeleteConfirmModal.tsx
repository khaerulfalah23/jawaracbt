"use client";

import { useEffect } from "react";
import { Trash2, X } from "lucide-react";

// Types
interface DeleteConfirmModalProps {
  isOpen: boolean;
  teacherName: string;
  entityLabel?: string;
  isLoading?: boolean;
  confirmLabel?: string;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
}

const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  isOpen,
  teacherName,
  entityLabel = "Teacher",
  isLoading = false,
  confirmLabel = "Delete",
  onClose,
  onConfirm,
}) => {
  // Prevent scroll when modal is open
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

  // Don't render if modal is not open
  if (!isOpen) return null;

  // Handle backdrop click
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div
      id="deleteModal"
      className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-[20px] border border-[#DCDEDD] w-full max-w-lg mx-4 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#DCDEDD]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-red-100 rounded-[12px] flex items-center justify-center">
                <Trash2 className="w-6 h-6 text-[#0C1C3C]" />
              </div>
              <div>
                <h3 className="text-brand-dark text-xl font-bold">
                  Delete {entityLabel}
                </h3>
                <p className="text-brand-dark text-sm font-normal">
                  This action cannot be undone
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

        {/* Modal Content */}
        <div className="p-4">
          <p className="text-gray-600 text-base mb-6 text-center">
            Are you sure you want to delete &quot;
            <span className="font-semibold text-brand-dark">{teacherName}</span>
            &quot;?
          </p>
          <div className="flex items-center gap-3 justify-center">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="cursor-pointer btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] transition-all duration-300 px-6 py-3"
            >
              <span className="text-brand-dark text-base font-medium">
                Cancel
              </span>
            </button>
            <button
              onClick={onConfirm}
              disabled={isLoading}
              className="cursor-pointer btn-secondary bg-red-600 hover:bg-red-700 rounded-[12px] transition-all duration-300 px-6 py-3 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              <span className="text-white text-base font-semibold">
                {isLoading ? "Deleting..." : confirmLabel}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteConfirmModal;
