"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import Toast from "@/components/modals/Toast";
import { StudentFormFields } from "@/components/students/form/StudentFormFields";
import { StudentPhotoPanel } from "@/components/students/form/StudentPhotoPanel";
import { useCreateStudent } from "@/hooks/users/students/useCreateStudent";
import {
  useStudentFormState,
  type StudentFormErrors,
  type StudentFormValues,
} from "@/hooks/users/students/useStudentFormState";
import type { StudentGender } from "@/types/users/students";
import { ChevronRight, GraduationCap, Sparkles } from "lucide-react";

export function AddStudentForm() {
  const { submit, errors, isSubmitting, toast, closeToast } =
    useCreateStudent();
  const initialValues: StudentFormValues = {
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    gender: "",
    photo: null,
  };
  const {
    formData,
    photoPreview,
    photoError,
    photoInputRef,
    handleInputChange,
    handleGenderChange,
    handlePhotoChange,
    handleRemovePhoto,
    handlePhotoInputClick,
    resetForm,
  } = useStudentFormState({ initialValues });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = await submit(
      {
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        gender: formData.gender as StudentGender,
      },
      formData.photo,
    );

    if (result?.success) {
      resetForm();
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
              href="/dashboard/users/students"
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Students
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-brand-dark font-medium">Add Student</span>
          </nav>
        </div>

        <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
          <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-20 h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
                <GraduationCap className="w-10 h-10 text-[#1F2937] relative z-10" />
              </div>
              <div>
                <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                  Add New Student
                </h1>
                <p className="text-brand-dark text-base font-normal">
                  Create a new student account with classroom assignment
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
              Student Details
            </h3>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="bg-white rounded-[20px] px-6 py-6 w-full order-2 lg:order-1 lg:w-[calc(100%-370px)]">
              <form className="space-y-6" onSubmit={handleSubmit}>
                <StudentFormFields
                  formData={formData}
                  errors={errors as StudentFormErrors}
                  mode="create"
                  onInputChange={handleInputChange}
                  onGenderChange={handleGenderChange}
                />

                <div className="flex flex-col-reverse items-stretch gap-4 pt-3 sm:flex-row sm:items-center sm:justify-end">
                  <Link
                    href="/dashboard/users/students"
                    className="cursor-pointer border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-6 py-3 text-center"
                  >
                    <span className="text-brand-dark text-base font-medium">
                      Cancel
                    </span>
                  </Link>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cursor-pointer btn-secondary rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] transition-all duration-300 blue-gradient blue-btn-shadow px-6 py-3 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span className="text-brand-white text-base font-semibold">
                      {isSubmitting ? "Creating..." : "Create Student Account"}
                    </span>
                  </button>
                </div>
              </form>
            </div>

            <div className="w-full lg:w-[350px] bg-white rounded-[20px] px-6 py-6 h-fit order-1 lg:order-2">
              <StudentPhotoPanel
                previewUrl={photoPreview}
                previewAlt="Student photo"
                error={photoError}
                inputRef={photoInputRef}
                onInputClick={handlePhotoInputClick}
                onInputChange={handlePhotoChange}
                onRemove={handleRemovePhoto}
              />
            </div>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
