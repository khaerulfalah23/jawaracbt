"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import Toast from "@/components/modals/Toast";
import { ClassroomFormFields } from "@/components/classrooms/form/ClassroomFormFields";
import { ClassroomPhotoPanel } from "@/components/classrooms/form/ClassroomPhotoPanel";
import { useClassroomForm } from "@/hooks/classrooms/useClassroomForm";
import { useRouter } from "next/navigation";
import { ChevronRight, School, Sparkles } from "lucide-react";

export function AddClassroomForm() {
  const router = useRouter();
  const {
    formData,
    errors,
    isSubmitting,
    toast,
    closeToast,
    photoPreview,
    photoError,
    photoInputRef,
    handleInputChange,
    handlePhotoChange,
    handleRemovePhoto,
    handlePhotoInputClick,
    handleSubmit,
    hasChanges,
  } = useClassroomForm();

  const handleSubmitForm = async (event: FormEvent<HTMLFormElement>) => {
    const success = await handleSubmit(event);
    if (success) {
      router.push("/dashboard/schools/classrooms");
    }
  };

  const handleCancel = () => {
    if (hasChanges()) {
      if (
        window.confirm(
          "Are you sure you want to cancel? All unsaved changes will be lost.",
        )
      ) {
        router.back();
      }
      return;
    }

    router.back();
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
          <nav className="flex items-center gap-2 text-sm">
            <Link
              href="/dashboard/overview"
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Dashboard
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <Link
              href="/dashboard/schools/classrooms"
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Classrooms
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-brand-dark font-medium">Add Classroom</span>
          </nav>
        </div>

        <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
          <div className="flex items-center justify-between pl-2 pr-2">
            <div className="flex items-center gap-4">
              <div className="w-20 h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
                <School className="w-10 h-10 text-[#1F2937] relative z-10" />
              </div>
              <div>
                <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                  Add New Classroom
                </h1>
                <p className="text-brand-dark text-base font-normal">
                  Create a new virtual classroom for student enrollment
                </p>
              </div>
            </div>
            <div className="w-full sm:w-auto">
              <button
                type="button"
                className="w-full sm:w-auto cursor-pointer px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-[12px] font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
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
              Classroom Details
            </h3>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row">
            <ClassroomFormFields
              className="bg-white rounded-[20px] px-6 py-6 w-full lg:w-[calc(100%-370px)] order-2 lg:order-1"
              formData={formData}
              errors={errors}
              isSubmitting={isSubmitting}
              onInputChange={handleInputChange}
              onSubmit={handleSubmitForm}
              onCancel={handleCancel}
            />

            <ClassroomPhotoPanel
              className="w-full lg:w-[350px] bg-white rounded-[20px] px-6 py-6 h-fit order-1 lg:order-2"
              photoPreview={photoPreview}
              photoError={photoError}
              inputRef={photoInputRef}
              onPhotoInputClick={handlePhotoInputClick}
              onPhotoChange={handlePhotoChange}
              onRemovePhoto={handleRemovePhoto}
            />
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
