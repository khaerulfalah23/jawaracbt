"use client";

import type { ChangeEvent } from "react";
import type {
  TopicFormErrors,
  TopicFormValues,
} from "@/hooks/topics/useTopicFormState";

type TopicFormFieldsProps = {
  formData: TopicFormValues;
  errors: TopicFormErrors;
  onInputChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
};

export function TopicFormFields({
  formData,
  errors,
  onInputChange,
}: TopicFormFieldsProps) {
  return (
    <>
      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          Topic Name <span className="text-[#EF3F09]">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={onInputChange}
          aria-invalid={Boolean(errors.name)}
          className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium ${
            errors.name
              ? "border-red-500 focus:border-red-500"
              : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
          }`}
          placeholder="Enter topic name (e.g., Mathematics, Science, Literature)"
          required
        />
        {errors.name ? (
          <p className="mt-2 text-xs text-red-600">{errors.name}</p>
        ) : null}
      </div>

      <div className="mb-0">
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          About Topic
        </label>
        <textarea
          name="about"
          rows={4}
          value={formData.about}
          onChange={onInputChange}
          aria-invalid={Boolean(errors.about)}
          className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium ${
            errors.about
              ? "border-red-500 focus:border-red-500"
              : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
          }`}
          placeholder="Describe the topic, its scope, and academic areas it covers..."
        />
        {errors.about ? (
          <p className="mt-2 text-xs text-red-600">{errors.about}</p>
        ) : null}
      </div>
    </>
  );
}
