"use client";

import type { ChangeEvent, FormEvent } from "react";
import { Calendar, Info } from "lucide-react";
import type {
  SubjectExamFormData,
  SubjectExamFormErrors,
} from "@/types/subjects/exams";

type SubjectExamFormFieldsProps = {
  className?: string;
  formData: SubjectExamFormData;
  errors: SubjectExamFormErrors;
  isSubmitting: boolean;
  durationText?: string | null;
  onInputChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  submitLabel?: string;
  submittingLabel?: string;
};

export function SubjectExamFormFields({
  className,
  formData,
  errors,
  isSubmitting,
  durationText,
  onInputChange,
  onSubmit,
  onCancel,
  submitLabel = "Create Exam",
  submittingLabel = "Creating...",
}: SubjectExamFormFieldsProps) {
  return (
    <div className={className}>
      <form className="space-y-6" onSubmit={onSubmit}>
        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Exam Name <span className="text-[#EF3F09]">*</span>
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={onInputChange}
            aria-invalid={Boolean(errors.name)}
            className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium outline-none ${
              errors.name
                ? "border-red-500 focus:border-red-500"
                : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
            }`}
            placeholder="Enter exam name (e.g., Midterm Algebra Test)"
            required
          />
          {errors.name ? (
            <p className="mt-2 text-xs text-red-600">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            About Exam
          </label>
          <textarea
            name="about"
            value={formData.about}
            onChange={onInputChange}
            rows={3}
            aria-invalid={Boolean(errors.about)}
            className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium outline-none resize-none ${
              errors.about
                ? "border-red-500 focus:border-red-500"
                : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
            }`}
            placeholder="Describe the exam purpose, scope, and objectives..."
          />
          {errors.about ? (
            <p className="mt-2 text-xs text-red-600">{errors.about}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Total Points
          </label>
          <input
            type="number"
            name="total_points"
            min="1"
            disabled
            className="w-full px-4 py-3 border border-[#DCDEDD] rounded-[16px] bg-gray-100 text-gray-500 cursor-not-allowed font-medium"
            placeholder="Will be calculated automatically"
            value="100"
          />

          <div
            className="mt-3 p-3 rounded-[12px]"
            style={{ backgroundColor: "#D8B0FF", border: "1px solid #B794F6" }}
          >
            <div className="flex items-start gap-2">
              <Info
                className="w-4 h-4 mt-0.5 flex-shrink-0"
                style={{ color: "#3A0962" }}
              />
              <p className="text-sm" style={{ color: "#3A0962" }}>
                <span className="font-semibold">Auto-calculated:</span> Total
                points will be determined by the sum of all question points when
                you add questions to this exam.
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-brand-dark text-sm font-semibold mb-2">
              Start Date <span className="text-[#EF3F09]">*</span>
            </label>
            <input
              type="date"
              name="startedAt"
              value={formData.startedAt}
              onChange={onInputChange}
              aria-invalid={Boolean(errors.startedAt)}
              className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium outline-none ${
                errors.startedAt
                  ? "border-red-500 focus:border-red-500"
                  : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
              }`}
              required
            />
            {errors.startedAt ? (
              <p className="mt-2 text-xs text-red-600">{errors.startedAt}</p>
            ) : null}
          </div>

          <div>
            <label className="block text-brand-dark text-sm font-semibold mb-2">
              End Date <span className="text-[#EF3F09]">*</span>
            </label>
            <input
              type="date"
              name="endedAt"
              value={formData.endedAt}
              onChange={onInputChange}
              aria-invalid={Boolean(errors.endedAt)}
              className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium outline-none ${
                errors.endedAt
                  ? "border-red-500 focus:border-red-500"
                  : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
              }`}
              required
            />
            {errors.endedAt ? (
              <p className="mt-2 text-xs text-red-600">{errors.endedAt}</p>
            ) : null}
          </div>
        </div>

        {durationText ? (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-[12px]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-blue-600" />
              <span className="text-blue-800 font-semibold text-sm">
                Exam Period: <span>{durationText}</span>
              </span>
            </div>
          </div>
        ) : null}

        <div className="flex flex-col sm:flex-row justify-end items-center gap-4 pt-3">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="cursor-pointer w-full sm:w-auto btn-secondary border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-6 py-3 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span className="text-brand-dark text-base font-medium">
              Cancel
            </span>
          </button>

          <button
            type="submit"
            className="cursor-pointer w-full sm:w-auto btn-secondary rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] transition-all duration-300 blue-gradient blue-btn-shadow px-6 py-3"
            disabled={isSubmitting}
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
