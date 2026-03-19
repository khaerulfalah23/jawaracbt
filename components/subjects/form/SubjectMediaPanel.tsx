"use client";

import type { ChangeEvent } from "react";
import Image from "next/image";
import { FileText, Image as ImageIcon, X } from "lucide-react";

type PdfInfo = { name: string; size: string };

type SubjectMediaPanelProps = {
  className?: string;
  photoPreview: string | null;
  photoError: string | null;
  pdfInfo: PdfInfo[];
  pdfError: string | null;
  onPhotoInputClick: () => void;
  onPhotoChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePhoto: () => void;
  onPdfInputClick: () => void;
  onPdfChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onRemovePdf: (index: number) => void;
  canAddMorePdf: boolean;
};

export function SubjectMediaPanel({
  className,
  photoPreview,
  photoError,
  pdfInfo,
  pdfError,
  onPhotoInputClick,
  onPhotoChange,
  onRemovePhoto,
  onPdfInputClick,
  onPdfChange,
  onRemovePdf,
  canAddMorePdf,
}: SubjectMediaPanelProps) {
  return (
    <div className={className}>
      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          Subject Photo
        </label>
        <div className="relative">
          {!photoPreview && (
            <div
              id="photo-placeholder"
              className="border-2 border-dashed border-[#DCDEDD] rounded-[16px] p-6 hover:border-[#EF3F09] transition-all duration-300 cursor-pointer"
              onClick={onPhotoInputClick}
            >
              <div className="text-center">
                <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-400">PNG, JPG up to 2MB</p>
                <button
                  type="button"
                  className="mt-3 px-4 py-2 border border-[#DCDEDD] rounded-[12px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300"
                >
                  Choose File
                </button>
              </div>
            </div>
          )}

          {photoPreview && (
            <div id="photo-preview" className="relative">
              <Image
                id="preview-image"
                src={photoPreview}
                alt="Subject Photo"
                width={600}
                height={192}
                unoptimized
                className="w-full h-48 object-cover rounded-[16px] border-2 border-[#DCDEDD]"
              />
              <button
                type="button"
                onClick={onRemovePhoto}
                className="absolute top-2 right-2 w-8 h-8 bg-red-500 hover:bg-red-600 text-white rounded-full flex items-center justify-center transition-all duration-300 shadow-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {photoError ? (
            <p className="mt-2 text-xs text-red-600">{photoError}</p>
          ) : null}

          <input
            type="file"
            name="photo"
            accept="image/*"
            className="hidden"
            id="photo-upload"
            onChange={onPhotoChange}
          />
        </div>
      </div>

      <div className="mt-6">
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          Course Content (PDF)
        </label>
        <div className="relative space-y-3">
          {pdfInfo.length === 0 ? (
            <div
              id="pdf-placeholder"
              className="border-2 border-dashed border-[#DCDEDD] rounded-[16px] p-6 hover:border-[#EF3F09] transition-all duration-300 cursor-pointer"
              onClick={onPdfInputClick}
            >
              <div className="text-center">
                <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-2">
                  Click to upload or drag and drop
                </p>
                <p className="text-xs text-gray-400">
                  PDF only, up to 5 files (max 5MB each)
                </p>
                <button
                  type="button"
                  className="mt-3 px-4 py-2 border border-[#DCDEDD] rounded-[12px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300"
                >
                  Choose Files
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {pdfInfo.map((info, index) => (
                <div
                  key={`${info.name}-${index}`}
                  className="w-full p-4 border-2 border-[#DCDEDD] rounded-[16px] bg-gray-50 relative"
                >
                  <button
                    type="button"
                    onClick={() => onRemovePdf(index)}
                    className="absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="flex items-center gap-3 pr-10">
                    <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center shrink-0">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-brand-dark text-xs sm:text-sm font-semibold break-all leading-snug">
                        {info.name}
                      </h4>
                      <p className="text-gray-500 text-xs">{info.size}</p>
                    </div>
                  </div>
                </div>
              ))}

              {canAddMorePdf ? (
                <button
                  type="button"
                  onClick={onPdfInputClick}
                  className="w-full px-4 py-3 border border-[#DCDEDD] rounded-[12px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300"
                >
                  Add more PDFs
                </button>
              ) : null}
            </div>
          )}

          {pdfError ? (
            <p className="mt-2 text-xs text-red-600">{pdfError}</p>
          ) : null}

          <input
            type="file"
            id="content-upload"
            name="content"
            accept=".pdf"
            className="hidden"
            multiple
            onChange={onPdfChange}
          />
        </div>
      </div>
    </div>
  );
}
