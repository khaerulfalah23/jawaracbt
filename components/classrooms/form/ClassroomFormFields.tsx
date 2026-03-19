"use client";

import type { ChangeEvent, FormEvent } from "react";
import type { ClassroomFormData, ClassroomFormErrors } from "@/types/classrooms";

type ClassroomFormFieldsProps = {
  className?: string;
  formData: ClassroomFormData;
  errors: ClassroomFormErrors;
  isSubmitting: boolean;
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  submitLabel?: string;
  submittingLabel?: string;
};

export function ClassroomFormFields({
  className,
  formData,
  errors,
  isSubmitting,
  onInputChange,
  onSubmit,
  onCancel,
  submitLabel = "Create Classroom",
  submittingLabel = "Creating...",
}: ClassroomFormFieldsProps) {
  return (
    <div className={className}>
      <form onSubmit={onSubmit} className="space-y-6">
        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Classroom Name <span className="text-[#EF3F09]">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={onInputChange}
            className="w-full px-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 font-medium outline-none"
            placeholder="Enter classroom name (e.g., Class 10A, Grade 7 Science)"
            required
          />
          {errors.name ? (
            <p className="text-xs text-red-600 mt-2">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Grade Level <span className="text-[#EF3F09]">*</span>
          </label>
          <input
            type="number"
            name="grade"
            value={formData.grade}
            onChange={onInputChange}
            min="1"
            max="12"
            className="w-full px-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 font-medium outline-none"
            placeholder="Enter grade level (1-12)"
            required
          />
          {errors.grade ? (
            <p className="text-xs text-red-600 mt-2">{errors.grade}</p>
          ) : null}
        </div>

        <div className="flex justify-end items-center gap-4 pt-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="cursor-pointer btn-secondary border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-6 py-3"
          >
            <span className="text-brand-dark text-base font-medium">
              Cancel
            </span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer btn-secondary rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] transition-all duration-300 blue-gradient blue-btn-shadow px-6 py-3 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span className="text-brand-white text-base font-semibold">
              {isSubmitting ? submittingLabel : submitLabel}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
