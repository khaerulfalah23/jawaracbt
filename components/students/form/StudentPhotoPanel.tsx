"use client";

import type { ChangeEvent, RefObject } from "react";
import Image from "next/image";
import { Image as ImageIcon, X } from "lucide-react";

type StudentPhotoPanelProps = {
  previewUrl: string | null;
  previewAlt: string;
  error: string | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onInputClick: () => void;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
};

export function StudentPhotoPanel({
  previewUrl,
  previewAlt,
  error,
  inputRef,
  onInputClick,
  onInputChange,
  onRemove,
}: StudentPhotoPanelProps) {
  return (
    <div>
      <label className="block text-brand-dark text-sm font-semibold mb-2">
        Student Photo
      </label>
      <div className="relative">
        {!previewUrl ? (
          <div
            className="border-2 border-dashed border-[#DCDEDD] rounded-[16px] p-6 hover:border-[#EF3F09] transition-all duration-300 cursor-pointer"
            onClick={onInputClick}
          >
            <div className="text-center">
              <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-sm text-gray-600 mb-2">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-gray-400">
                (Formats: PNG, JPG, JPEG, WEBP. Max size: 2MB)
              </p>
              <button
                type="button"
                className="cursor-pointer mt-3 px-4 py-2 border border-[#DCDEDD] rounded-[12px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300"
              >
                Choose File
              </button>
            </div>
          </div>
        ) : (
          <div className="relative">
            <Image
              src={previewUrl}
              alt={previewAlt}
              width={600}
              height={192}
              unoptimized
              className="w-full h-48 object-cover rounded-[16px] border-2 border-[#DCDEDD]"
            />
            <button
              type="button"
              onClick={onRemove}
              className="cursor-pointer absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-all duration-300 shadow-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <input
          type="file"
          accept="image/*"
          className="hidden"
          ref={inputRef}
          onChange={onInputChange}
        />
      </div>
      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}
