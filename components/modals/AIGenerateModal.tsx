"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

export type AILanguage = "English" | "Indonesia";

type AIGenerateModalProps = {
  isOpen: boolean;
  title?: string;
  description?: string;
  autoDescription?: string;
  manualDescription?: string;
  aiLanguage: AILanguage;
  onLanguageChange: (value: AILanguage) => void;
  aiSeed: string;
  onSeedChange: (value: string) => void;
  aiAbout: string;
  onAboutChange: (value: string) => void;
  onAutoGenerate: () => void;
  onManualGenerate: () => void;
  isGenerating: boolean;
  onClose: () => void;
  error?: string | null;
  autoButtonLabel?: string;
  manualButtonLabel?: string;
  seedPlaceholder?: string;
  aboutPlaceholder?: string;
};

export default function AIGenerateModal({
  isOpen,
  title = "AI Generate",
  description = "Choose auto generation or provide a custom prompt.",
  autoDescription = "Uses the current inputs as hints.",
  manualDescription = "Manual prompt",
  aiLanguage,
  onLanguageChange,
  aiSeed,
  onSeedChange,
  aiAbout,
  onAboutChange,
  onAutoGenerate,
  onManualGenerate,
  isGenerating,
  onClose,
  error,
  autoButtonLabel = "Generate Automatically",
  manualButtonLabel = "Generate With Prompt",
  seedPlaceholder = "Topic seed (optional)",
  aboutPlaceholder = "Description seed (optional)",
}: AIGenerateModalProps) {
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

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[20px] bg-white p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-brand-dark text-lg font-bold">{title}</h3>
            <p className="text-xs text-gray-500">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer w-9 h-9 rounded-full border border-[#DCDEDD] flex items-center justify-center hover:border-[#EF3F09] transition-all duration-200"
            aria-label="Close AI generate modal"
          >
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-[16px] border border-[#DCDEDD] p-4">
            <p className="text-sm font-semibold text-brand-dark mb-1">
              Auto generate
            </p>
            <p className="text-xs text-gray-500 mb-3">{autoDescription}</p>
            <select
              value={aiLanguage}
              onChange={(event) =>
                onLanguageChange(event.target.value as AILanguage)
              }
              className="mb-3 w-full rounded-[12px] border border-[#DCDEDD] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#EF3F09] transition-all duration-200"
            >
              <option value="English">English</option>
              <option value="Indonesia">Indonesia</option>
            </select>
            <button
              type="button"
              onClick={onAutoGenerate}
              disabled={isGenerating}
              className="cursor-pointer w-full rounded-[12px] border border-[#DCDEDD] py-2 text-sm font-semibold text-brand-dark hover:border-[#EF3F09] transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isGenerating ? "Generating..." : autoButtonLabel}
            </button>
          </div>

          <div className="rounded-[16px] border border-[#DCDEDD] p-4 space-y-3">
            <p className="text-sm font-semibold text-brand-dark">
              {manualDescription}
            </p>
            <select
              value={aiLanguage}
              onChange={(event) =>
                onLanguageChange(event.target.value as AILanguage)
              }
              className="w-full rounded-[12px] border border-[#DCDEDD] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#EF3F09] transition-all duration-200"
            >
              <option value="English">English</option>
              <option value="Indonesia">Indonesia</option>
            </select>
            <input
              type="text"
              value={aiSeed}
              onChange={(event) => onSeedChange(event.target.value)}
              className="w-full rounded-[12px] border border-[#DCDEDD] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#EF3F09] transition-all duration-200"
              placeholder={seedPlaceholder}
            />
            <textarea
              rows={3}
              value={aiAbout}
              onChange={(event) => onAboutChange(event.target.value)}
              className="w-full rounded-[12px] border border-[#DCDEDD] px-3 py-2 text-sm font-semibold focus:outline-none focus:border-[#EF3F09] transition-all duration-200"
              placeholder={aboutPlaceholder}
            />
            <button
              type="button"
              onClick={onManualGenerate}
              disabled={isGenerating}
              className="cursor-pointer w-full rounded-[12px] bg-gradient-to-r from-purple-500 to-pink-500 py-2 text-sm font-semibold text-white hover:from-purple-600 hover:to-pink-600 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isGenerating ? "Generating..." : manualButtonLabel}
            </button>
          </div>

          {error ? <p className="text-xs text-red-600">{error}</p> : null}
        </div>
      </div>
    </div>
  );
}
