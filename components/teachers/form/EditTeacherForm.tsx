"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, Sparkles, UserCheck } from "lucide-react";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import { ConfirmModal } from "@/components/modals/ConfirmModal";
import Toast from "@/components/modals/Toast";
import { TeacherFormFields } from "@/components/teachers/form/TeacherFormFields";
import { TeacherPhotoPanel } from "@/components/teachers/form/TeacherPhotoPanel";
import { useTeacherDetail } from "@/hooks/users/teachers/useTeacherDetail";
import {
  useTeacherFormState,
  type TeacherFormErrors,
  type TeacherFormValues,
} from "@/hooks/users/teachers/useTeacherFormState";
import { useUpdateTeacher } from "@/hooks/users/teachers/useUpdateTeacher";
import type {
  TeacherDetailResult,
  TeacherGender,
} from "@/types/users/teachers";

type EditTeacherFormProps = {
  teacherId: string;
};

const normalizeGender = (value?: string | null): TeacherGender | "" => {
  const normalized = value?.toLowerCase();
  if (normalized === "male" || normalized === "female") {
    return normalized;
  }
  return "";
};

export function EditTeacherForm({ teacherId }: EditTeacherFormProps) {
  const { data, isLoading, error } = useTeacherDetail(teacherId);

  if (isLoading) {
    return (
      <MotionSection as="main" className="flex-1 p-5">
        <div className="mx-auto max-w-7xl">
          <div className="bg-white rounded-[20px] p-6 text-sm text-gray-500">
            Loading teacher data...
          </div>
        </div>
      </MotionSection>
    );
  }

  if (!data || error) {
    return (
      <MotionSection as="main" className="flex-1 p-5">
        <div className="mx-auto max-w-7xl">
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load teacher data."}
          </div>
        </div>
      </MotionSection>
    );
  }

  return <EditTeacherFormContent teacherId={teacherId} data={data} />;
}

type EditTeacherFormContentProps = {
  teacherId: string;
  data: TeacherDetailResult;
};

function EditTeacherFormContent({
  teacherId,
  data,
}: EditTeacherFormContentProps) {
  const router = useRouter();
  const { submit, errors, isSubmitting, toast, closeToast } =
    useUpdateTeacher();
  const [isCancelOpen, setIsCancelOpen] = useState(false);

  const initialValues: TeacherFormValues = {
    name: data.info.fullName ?? "",
    email: data.info.email ?? "",
    password: "",
    confirmPassword: "",
    gender: normalizeGender(data.info.gender),
    photo: null,
  };

  const {
    formData,
    photoPreview,
    photoError,
    photoRemoved,
    photoInputRef,
    handleInputChange,
    handleGenderChange,
    handlePhotoChange,
    handleRemovePhoto,
    handlePhotoInputClick,
    hasChanges,
  } = useTeacherFormState({
    initialValues,
    initialPhotoUrl: data.info.photoUrl ?? null,
  });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = await submit(
      {
        teacherId,
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        gender: formData.gender as TeacherGender,
        photoPath: photoRemoved ? null : undefined,
      },
      formData.photo,
    );

    if (result?.success) {
      router.push(`/dashboard/users/teachers/${teacherId}/detail`);
    }
  };

  const handleCancel = () => {
    if (hasChanges()) {
      setIsCancelOpen(true);
      return;
    }

    router.back();
  };

  const handleCancelConfirm = () => {
    setIsCancelOpen(false);
    router.back();
  };

  return (
    <MotionSection as="main" className="flex-1 p-5">
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <ConfirmModal
        isOpen={isCancelOpen}
        title="Discard changes?"
        description="All unsaved changes will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Continue editing"
        onClose={() => setIsCancelOpen(false)}
        onConfirm={handleCancelConfirm}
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
              href="/dashboard/users/teachers"
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Teachers
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-gray-900 font-medium">Edit Teacher</span>
          </nav>
        </div>

        <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
          <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-20 h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[26px]" />
                <UserCheck className="w-10 h-10 text-[#1F2937] relative z-10" />
              </div>
              <div>
                <h1 className="text-gray-900 text-3xl font-extrabold mb-2">
                  Edit Teacher
                </h1>
                <p className="text-gray-900 text-base font-normal">
                  Update teacher information and modify account details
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
            <h3 className="text-gray-900 text-lg font-bold ml-5">
              Teacher Details
            </h3>
          </div>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
            <div className="bg-white rounded-[20px] px-6 py-6 w-full order-2 lg:order-1 lg:w-[calc(100%-370px)]">
              <form onSubmit={handleSubmit} className="space-y-6">
                <TeacherFormFields
                  formData={formData}
                  errors={errors as TeacherFormErrors}
                  mode="edit"
                  onInputChange={handleInputChange}
                  onGenderChange={handleGenderChange}
                />

                <div className="flex flex-wrap justify-end items-center gap-4 pt-3">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="cursor-pointer btn-secondary border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-6 py-3"
                  >
                    <span className="text-gray-900 text-base font-medium">
                      Cancel
                    </span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cursor-pointer btn-secondary rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] transition-all duration-300 blue-gradient blue-btn-shadow px-6 py-3"
                  >
                    <span className="text-white text-base font-semibold">
                      {isSubmitting ? "Saving..." : "Save Changes"}
                    </span>
                  </button>
                </div>
              </form>
            </div>

            <div className="w-full bg-white rounded-[20px] px-6 py-6 h-fit order-1 lg:order-2 lg:w-[350px]">
              <TeacherPhotoPanel
                previewUrl={photoPreview}
                previewAlt={formData.name || "Teacher photo"}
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
