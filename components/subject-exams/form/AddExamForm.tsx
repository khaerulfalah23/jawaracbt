"use client";

import type { FormEvent } from "react";
import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import Toast from "@/components/modals/Toast";
import { SubjectExamFormFields } from "@/components/subject-exams/form/SubjectExamFormFields";
import { SubjectExamInfoPanel } from "@/components/subject-exams/form/SubjectExamInfoPanel";
import { useCreateSubjectExam } from "@/hooks/subjects/useCreateSubjectExam";
import { useSubjectDetail } from "@/hooks/subjects/useSubjectDetail";
import { useSubjectExamForm } from "@/hooks/subjects/useSubjectExamForm";
import { ChevronRight, ClipboardList, Sparkles } from "lucide-react";

type AddExamFormProps = {
  subjectId: string;
  basePath?: string;
};

export function AddExamForm({
  subjectId,
  basePath = "/dashboard/subjects",
}: AddExamFormProps) {
  const router = useRouter();
  const {
    data: subjectDetail,
    isLoading,
    isError,
    error,
  } = useSubjectDetail(subjectId);
  const { formData, handleInputChange } = useSubjectExamForm();
  const { submit, errors, isSubmitting, toast, closeToast } =
    useCreateSubjectExam(subjectId);
  const subjectErrorMessage = isError
    ? error instanceof Error
      ? error.message
      : "Failed to load subject."
    : null;

  const durationText = useMemo(() => {
    if (!formData.startedAt || !formData.endedAt) return null;
    const start = new Date(formData.startedAt);
    const end = new Date(formData.endedAt);

    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return null;
    }

    if (end < start) return null;

    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Same day exam";
    if (diffDays === 1) return "1 day";
    return `${diffDays} days`;
  }, [formData.endedAt, formData.startedAt]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = await submit({
      subjectId,
      name: formData.name,
      about: formData.about,
      startedAt: formData.startedAt || null,
      endedAt: formData.endedAt || null,
    });

    if (result?.success) {
      router.push(`${basePath}/${subjectId}/exams`);
    }
  };

  return (
    <MotionSection as="main" className="main-content flex-1 p-5">
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <div className="mx-auto w-full max-w-none">
        <div className="my-4">
          <nav className="flex flex-wrap items-center gap-2 text-sm">
            <Link
              href="/dashboard/overview"
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Dashboard
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <Link
              href={basePath}
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Subjects
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <Link
              href={`${basePath}/${subjectId}/exams`}
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Subject Exams
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-brand-dark font-medium">Add Exam</span>
          </nav>
        </div>

        <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
          <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-16 h-16 sm:w-20 sm:h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
                <ClipboardList className="w-10 h-10 text-[#0C1C3C] relative z-10" />
              </div>
              <div>
                <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                  Create New Exam
                </h1>
                <p className="text-brand-dark text-base font-normal">
                  Set up a new examination for your selected subject
                </p>
              </div>
            </div>
            <div>
              <button
                type="button"
                disabled
                className="cursor-pointer px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-[12px] font-medium opacity-60 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                AI Generate
              </button>
            </div>
          </div>
        </div>

        <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
          <div className="mb-4">
            <h3 className="text-brand-dark text-lg font-bold ml-5">
              Exam Details
            </h3>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row">
            <SubjectExamFormFields
              className="bg-white rounded-[20px] px-6 py-6 w-full order-2 lg:order-1 lg:w-[calc(100%-320px)]"
              formData={formData}
              errors={errors}
              isSubmitting={isSubmitting}
              durationText={durationText}
              onInputChange={handleInputChange}
              onSubmit={handleSubmit}
              onCancel={() =>
                router.push(`${basePath}/${subjectId}/exams`)
              }
              submitLabel="Create Exam"
              submittingLabel="Creating..."
            />

            <SubjectExamInfoPanel
              className="w-full lg:w-[300px] bg-white rounded-[20px] px-6 py-6 h-fit order-1 lg:order-2"
              subject={subjectDetail}
              isLoading={isLoading}
              errorMessage={subjectErrorMessage}
            />
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
