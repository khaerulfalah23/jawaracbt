"use client";

import type { ChangeEvent, FormEvent } from "react";
import Image from "next/image";
import { BookOpen, ChevronDown, User, X } from "lucide-react";
import type { TopicListItem } from "@/types/topics";
import type { TeacherListItem } from "@/types/users/teachers";
import type { SubjectFormData, SubjectFormErrors } from "@/types/subjects";

type SubjectFormFieldsProps = {
  className?: string;
  formData: SubjectFormData;
  errors: SubjectFormErrors;
  selectedTopic: TopicListItem | null;
  selectedTeacher: TeacherListItem | null;
  isTopicsLoading: boolean;
  isTeachersLoading: boolean;
  isSubmitting: boolean;
  onInputChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onOpenTopicModal: () => void;
  onClearTopic: () => void;
  onOpenTeacherModal: () => void;
  onClearTeacher: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  submitLabel?: string;
  submittingLabel?: string;
};

const getInitials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

export function SubjectFormFields({
  className,
  formData,
  errors,
  selectedTopic,
  selectedTeacher,
  isTopicsLoading,
  isTeachersLoading,
  isSubmitting,
  onInputChange,
  onOpenTopicModal,
  onClearTopic,
  onOpenTeacherModal,
  onClearTeacher,
  onSubmit,
  onCancel,
  submitLabel = "Create Subject",
  submittingLabel = "Creating...",
}: SubjectFormFieldsProps) {
  return (
    <div className={className}>
      <form className="space-y-6" onSubmit={onSubmit}>
        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Subject Name <span className="text-[#EF3F09]">*</span>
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
            placeholder="Enter subject name (e.g., Mathematics 101)"
            required
          />
          {errors.name ? (
            <p className="mt-2 text-xs text-red-600">{errors.name}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Tagline
          </label>
          <input
            type="text"
            name="tagline"
            value={formData.tagline}
            onChange={onInputChange}
            aria-invalid={Boolean(errors.tagline)}
            className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium outline-none ${
              errors.tagline
                ? "border-red-500 focus:border-red-500"
                : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
            }`}
            placeholder="Short description or tagline"
          />
          {errors.tagline ? (
            <p className="mt-2 text-xs text-red-600">{errors.tagline}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Topic <span className="text-[#EF3F09]">*</span>
          </label>
          <button
            type="button"
            onClick={onOpenTopicModal}
            disabled={isTopicsLoading}
            className={`cursor-pointer w-full border rounded-[16px] px-4 py-3 flex items-center gap-3 text-left transition-all duration-300 ${
              errors.topicId
                ? "border-red-500 focus:border-red-500"
                : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
            } ${isTopicsLoading ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            <BookOpen className="w-5 h-5 text-gray-400" />
            <span className="text-gray-500 font-normal flex-1">
              {selectedTopic
                ? selectedTopic.name
                : isTopicsLoading
                  ? "Loading topics..."
                  : "Select a topic"}
            </span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          {errors.topicId ? (
            <p className="mt-2 text-xs text-red-600">{errors.topicId}</p>
          ) : null}

          {selectedTopic && (
            <div className="mt-3 p-4 bg-gray-50 rounded-[12px] border border-[#DCDEDD]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 relative flex items-center justify-center rounded-[12px] overflow-hidden">
                  {selectedTopic.photoUrl ? (
                    <Image
                      src={selectedTopic.photoUrl}
                      alt={selectedTopic.name}
                      width={48}
                      height={48}
                      unoptimized
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <>
                      <div className="w-full h-full absolute bg-[#C5E151] rounded-[12px]" />
                      <BookOpen className="w-6 h-6 text-[#324700] relative z-10" />
                    </>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-brand-dark text-base font-semibold">
                    {selectedTopic.name}
                  </h4>
                  <p className="text-brand-dark text-sm">
                    {selectedTopic.about || "No description provided."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClearTopic}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Assign Teacher <span className="text-[#EF3F09]">*</span>
          </label>
          <button
            type="button"
            onClick={onOpenTeacherModal}
            disabled={isTeachersLoading}
            className={`cursor-pointer w-full border rounded-[16px] px-4 py-3 flex items-center gap-3 text-left transition-all duration-300 ${
              errors.teacherId
                ? "border-red-500 focus:border-red-500"
                : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
            } ${isTeachersLoading ? "opacity-70 cursor-not-allowed" : ""}`}
          >
            <User className="w-5 h-5 text-gray-400" />
            <span className="text-gray-500 font-normal flex-1">
              {selectedTeacher
                ? selectedTeacher.name
                : isTeachersLoading
                  ? "Loading teachers..."
                  : "Select a teacher"}
            </span>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </button>
          {errors.teacherId ? (
            <p className="mt-2 text-xs text-red-600">{errors.teacherId}</p>
          ) : null}

          {selectedTeacher && (
            <div className="mt-3 p-4 bg-gray-50 rounded-[12px] border border-[#DCDEDD]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                  {selectedTeacher.avatarUrl ? (
                    <Image
                      src={selectedTeacher.avatarUrl}
                      alt={selectedTeacher.name}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  ) : (
                    <span className="text-sm font-semibold text-brand-dark">
                      {getInitials(selectedTeacher.name)}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="text-brand-dark text-base font-semibold">
                    {selectedTeacher.name}
                  </h4>
                  <p className="text-brand-dark text-sm">
                    {selectedTeacher.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClearTeacher}
                  className="cursor-pointer text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="mb-0">
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            About Subject
          </label>
          <textarea
            name="about"
            rows={4}
            value={formData.about}
            onChange={onInputChange}
            aria-invalid={Boolean(errors.about)}
            className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium outline-none ${
              errors.about
                ? "border-red-500 focus:border-red-500"
                : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
            }`}
            placeholder="Describe the subject, learning objectives, and course overview..."
          />
          {errors.about ? (
            <p className="mt-2 text-xs text-red-600">{errors.about}</p>
          ) : null}
        </div>

        <div className="flex flex-col-reverse items-stretch gap-4 pt-3 sm:flex-row sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer btn-secondary border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-6 py-3 text-center"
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
