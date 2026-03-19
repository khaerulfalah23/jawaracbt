"use client";

import { useState } from "react";
import type { ReactNode } from "react";
import { Filter as FilterIcon } from "lucide-react";

type FilterProps = {
  title?: string;
  buttonLabel?: string;
  resetLabel?: string;
  isOpen?: boolean;
  onToggle?: () => void;
  onReset?: () => void;
  children: ReactNode;
};

export default function Filter({
  title = "Filter",
  buttonLabel = "Filter",
  resetLabel = "Reset filters",
  isOpen,
  onToggle,
  onReset,
  children,
}: FilterProps) {
  const [open, setOpen] = useState(false);
  const isControlled =
    typeof isOpen === "boolean" && typeof onToggle === "function";
  const visible = isControlled ? (isOpen as boolean) : open;

  const handleToggle = () => {
    if (isControlled) {
      onToggle?.();
      return;
    }
    setOpen((prev) => !prev);
  };

  const handleReset = () => {
    onReset?.();
    if (!isControlled) {
      setOpen(false);
    }
  };

  return (
    <div className="relative w-full sm:w-auto">
      <button
        type="button"
        className="cursor-pointer flex w-full items-center justify-center gap-2 text-sm px-4 py-2 rounded-lg border border-[#DCDEDD] hover:border-[#EF3F09] transition-all duration-300 bg-white sm:w-auto"
        onClick={handleToggle}
        aria-expanded={visible}
        aria-haspopup="dialog"
      >
        <FilterIcon className="w-4 h-4 text-gray-600" />
        <span className="text-[#0F172A] text-sm font-medium">
          {buttonLabel}
        </span>
      </button>

      {visible ? (
        <div className="absolute left-0 right-0 mt-2 w-full max-w-[calc(100vw-2rem)] rounded-xl border border-[#DCDEDD] bg-white p-4 shadow-lg z-20 sm:left-auto sm:right-0 sm:w-64 max-h-[70vh] overflow-y-auto">
          {title ? (
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              {title}
            </p>
          ) : null}
          <div className={title ? "mt-3 space-y-4" : "space-y-4"}>
            {children}
          </div>
          {onReset ? (
            <button
              type="button"
              className="cursor-pointer mt-4 w-full rounded-lg border border-[#DCDEDD] px-3 py-2 text-sm text-[#0F172A] hover:border-[#EF3F09] transition-all duration-300"
              onClick={handleReset}
            >
              {resetLabel}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
