"use client";

import Image from "next/image";
import type { ChangeEvent, RefObject } from "react";
import { Image as ImageIcon, X } from "lucide-react";

type ClassroomPhotoPanelProps = {
  className?: string;
  photoPreview: string | null;
  photoError: string | null;
  previewAlt?: string;
  inputRef: RefObject<HTMLInputElement | null>;
  onPhotoInputClick: () => void;
  onPhotoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
};

export function ClassroomPhotoPanel({
  className,
  photoPreview,
  photoError,
  previewAlt = "Classroom Photo",
  inputRef,
  onPhotoInputClick,
  onPhotoChange,
  onRemovePhoto,
}: ClassroomPhotoPanelProps) {
  return (
    <div className={className}>
      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          Classroom Photo
        </label>
        <div className="relative">
          {!photoPreview ? (
            <div
              id="photo-placeholder"
              onClick={onPhotoInputClick}
              className="border-2 border-dashed border-[#DCDEDD] rounded-[16px] p-6 hover:border-[#EF3F09] transition-all duration-300 cursor-pointer"
            >
              <div className="text-center">
                <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-400">PNG, JPG up to 2MB</p>
                <button
                  type="button"
                  onClick={onPhotoInputClick}
                  className="cursor-pointer mt-3 px-4 py-2 border border-[#DCDEDD] rounded-[12px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300"
                >
                  Choose File
                </button>
              </div>
            </div>
          ) : (
            <div id="photo-preview" className="relative">
              <Image
                id="preview-image"
                src={photoPreview}
                alt={previewAlt}
                width={600}
                height={192}
                unoptimized
                className="w-full h-48 object-cover rounded-[16px] border-2 border-[#DCDEDD]"
              />
              <button
                type="button"
                onClick={onRemovePhoto}
                className="cursor-pointer absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-all duration-300 shadow-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {photoError ? (
            <p className="text-xs text-red-600 mt-3">{photoError}</p>
          ) : null}

          <input
            type="file"
            name="photo"
            accept="image/*"
            className="hidden"
            id="photo-upload"
            ref={inputRef}
            onChange={onPhotoChange}
          />
        </div>
      </div>
    </div>
  );
}
