"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import AIGenerateModal from "@/components/modals/AIGenerateModal";
import { ConfirmModal } from "@/components/modals/ConfirmModal";
import Toast from "@/components/modals/Toast";
import { TopicFormFields } from "@/components/topics/form/TopicFormFields";
import { TopicPhotoPanel } from "@/components/topics/form/TopicPhotoPanel";
import { useTopicAIPrompt } from "@/hooks/topics/useTopicAIPrompt";
import {
  useTopicFormState,
  type TopicFormErrors,
  type TopicFormValues,
} from "@/hooks/topics/useTopicFormState";
import { useTopicDetail } from "@/hooks/topics/useTopicDetail";
import { useUpdateTopic } from "@/hooks/topics/useUpdateTopic";
import type { TopicDetail } from "@/types/topics";
import { BookOpen, ChevronRight, Sparkles } from "lucide-react";

type EditTopicFormProps = {
  topicId: string;
};

export function EditTopicForm({ topicId }: EditTopicFormProps) {
  const { data, isError, error } = useTopicDetail(topicId);

  if (isError) {
    return (
      <MotionSection as="main" className="flex-1 p-5">
        <div className="mx-auto max-w-7xl">
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load topic data."}
          </div>
        </div>
      </MotionSection>
    );
  }

  if (!data) {
    return null;
  }

  return <EditTopicFormContent topicId={topicId} data={data} />;
}

type EditTopicFormContentProps = {
  topicId: string;
  data: TopicDetail;
};

function EditTopicFormContent({ topicId, data }: EditTopicFormContentProps) {
  const router = useRouter();
  const { submit, errors, isSubmitting, toast, closeToast } = useUpdateTopic();
  const [isCancelOpen, setIsCancelOpen] = useState(false);
  const initialValues: TopicFormValues = {
    name: data.name,
    about: data.about,
    photo: null,
  };
  const {
    formData,
    setFormData,
    photoPreview,
    photoError,
    photoRemoved,
    photoInputRef,
    handleInputChange: handleFormChange,
    handlePhotoChange,
    handleRemovePhoto,
    handlePhotoInputClick,
    hasChanges,
  } = useTopicFormState({
    initialValues,
    initialPhotoUrl: data.photoUrl,
  });
  const aiPrompt = useTopicAIPrompt({
    name: formData.name,
    about: formData.about,
    onApply: (result) => {
      setFormData((prev) => ({
        ...prev,
        name: result.name,
        about: result.about,
      }));
    },
  });

  const handleFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    aiPrompt.clearAiError();
    handleFormChange(event);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedAbout = formData.about.trim();
    const result = await submit(
      {
        topicId,
        name: trimmedName,
        about: trimmedAbout ? trimmedAbout : undefined,
        photoPath: photoRemoved ? null : undefined,
      },
      formData.photo,
    );

    if (result?.success) {
      router.push("/dashboard/schools/topics");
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
              href="/dashboard/schools/topics"
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Topics
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-brand-dark font-medium">Edit Topic</span>
          </nav>
        </div>

        <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
          <div className="flex flex-col gap-4 pl-2 pr-2 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-20 h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                <div className="w-full h-full absolute bg-[#C5E151] rounded-[26px]" />
                <BookOpen className="w-10 h-10 text-[#324700] relative z-10" />
              </div>
              <div>
                <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                  Edit Topic
                </h1>
                <p className="text-brand-dark text-base font-normal">
                  Update topic information and modify category details
                </p>
              </div>
            </div>
            <div className="w-full sm:w-auto">
              <button
                type="button"
                onClick={aiPrompt.openPrompt}
                className="cursor-pointer w-full sm:w-auto px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-[12px] font-medium hover:from-purple-600 hover:to-pink-600 transition-all duration-300 flex items-center justify-center gap-2"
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
              Topic Details
            </h3>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="w-full lg:w-[350px] bg-white rounded-[20px] px-6 py-6 h-fit order-1 lg:order-2">
              <TopicPhotoPanel
                previewUrl={photoPreview}
                previewAlt={formData.name || "Topic photo"}
                error={photoError}
                inputRef={photoInputRef}
                onInputClick={handlePhotoInputClick}
                onInputChange={handlePhotoChange}
                onRemove={handleRemovePhoto}
              />
            </div>

            <div className="bg-white rounded-[20px] px-6 py-6 w-full order-2 lg:order-1 lg:w-[calc(100%-370px)]">
              <form onSubmit={handleSubmit} className="space-y-6">
                <TopicFormFields
                  formData={formData}
                  errors={errors as TopicFormErrors}
                  onInputChange={handleFieldChange}
                />

                <div className="flex flex-col-reverse items-stretch gap-4 pt-3 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="cursor-pointer btn-secondary border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-6 py-3 text-center"
                  >
                    <span className="text-brand-dark text-base font-medium">
                      Cancel
                    </span>
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="cursor-pointer btn-secondary rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] transition-all duration-300 blue-gradient blue-btn-shadow px-6 py-3"
                  >
                    <span className="text-brand-white text-base font-semibold">
                      {isSubmitting ? "Saving..." : "Save Changes"}
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <AIGenerateModal
        isOpen={aiPrompt.isPromptOpen}
        title="AI Generate Topic"
        description="Choose auto generation or provide a custom prompt."
        autoDescription="Uses the current topic name and description as hints."
        aiLanguage={aiPrompt.aiLanguage}
        onLanguageChange={aiPrompt.setAiLanguage}
        aiSeed={aiPrompt.aiSeed}
        onSeedChange={aiPrompt.setAiSeed}
        aiAbout={aiPrompt.aiAbout}
        onAboutChange={aiPrompt.setAiAbout}
        onAutoGenerate={aiPrompt.handleAutoGenerate}
        onManualGenerate={aiPrompt.handleManualGenerate}
        isGenerating={aiPrompt.isGenerating}
        onClose={aiPrompt.closePrompt}
        error={aiPrompt.aiError}
      />
    </MotionSection>
  );
}
