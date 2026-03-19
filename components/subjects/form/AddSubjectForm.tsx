"use client";

import Link from "next/link";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import SelectTeacherModal from "@/components/modals/SelectTeacherModal";
import SelectTopicModal from "@/components/modals/SelectTopicModal";
import Toast from "@/components/modals/Toast";
import { SubjectFormFields } from "@/components/subjects/form/SubjectFormFields";
import { SubjectMediaPanel } from "@/components/subjects/form/SubjectMediaPanel";
import { useSubjectForm } from "@/hooks/subjects/useSubjectForm";
import { ChevronRight, GraduationCap, Sparkles } from "lucide-react";

export function AddSubjectForm() {
  const {
    formData,
    errors,
    isSubmitting,
    toast,
    closeToast,
    topics,
    teachers,
    isTopicsLoading,
    isTeachersLoading,
    selectedTopic,
    selectedTeacher,
    photoPreview,
    pdfInfo,
    photoError,
    pdfError,
    isTopicModalOpen,
    isTeacherModalOpen,
    handleInputChange,
    handleSubmit,
    handleGoBack,
    handlePhotoInputClick,
    handlePdfInputClick,
    previewPhoto,
    removePhoto,
    previewPdf,
    removePdf,
    handleOpenTopicModal,
    handleSelectTopic,
    clearTopicSelection,
    handleOpenTeacherModal,
    handleSelectTeacher,
    clearTeacherSelection,
    setIsTopicModalOpen,
    setIsTeacherModalOpen,
  } = useSubjectForm();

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
              href="/dashboard/schools/subjects"
              className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
            >
              Subjects
            </Link>
            <ChevronRight className="w-4 h-4 text-gray-400" />
            <span className="text-brand-dark font-medium">Add Subject</span>
          </nav>
        </div>

        <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
          <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="w-20 h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                <div className="w-full h-full absolute bg-[#C5E151] rounded-[26px]" />
                <GraduationCap className="w-10 h-10 text-[#324700] relative z-10" />
              </div>
              <div>
                <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                  Add New Subject
                </h1>
                <p className="text-brand-dark text-base font-normal">
                  Create a new subject and assign it to a teacher and topic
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
              Subject Details
            </h3>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row">
            <SubjectFormFields
              className="bg-white rounded-[20px] px-6 py-6 w-full order-2 lg:order-1 lg:w-[calc(100%-370px)]"
              formData={formData}
              errors={errors}
              selectedTopic={selectedTopic}
              selectedTeacher={selectedTeacher}
              isTopicsLoading={isTopicsLoading}
              isTeachersLoading={isTeachersLoading}
              isSubmitting={isSubmitting}
              onInputChange={handleInputChange}
              onOpenTopicModal={handleOpenTopicModal}
              onClearTopic={clearTopicSelection}
              onOpenTeacherModal={handleOpenTeacherModal}
              onClearTeacher={clearTeacherSelection}
              onSubmit={handleSubmit}
              onCancel={handleGoBack}
            />

            <SubjectMediaPanel
              className="w-full lg:w-[350px] bg-white rounded-[20px] px-6 py-6 h-fit order-1 lg:order-2"
              photoPreview={photoPreview}
              photoError={photoError}
              pdfInfo={pdfInfo}
              pdfError={pdfError}
              onPhotoInputClick={handlePhotoInputClick}
              onPhotoChange={previewPhoto}
              onRemovePhoto={removePhoto}
              onPdfInputClick={handlePdfInputClick}
              onPdfChange={previewPdf}
              onRemovePdf={removePdf}
              canAddMorePdf={formData.contentFiles.length < 5}
            />
          </div>
        </div>
      </div>

      <SelectTopicModal
        key={isTopicModalOpen ? "topic-open" : "topic-closed"}
        isOpen={isTopicModalOpen}
        topics={topics}
        selectedTopicId={selectedTopic?.id}
        isLoading={isTopicsLoading}
        onClose={() => setIsTopicModalOpen(false)}
        onSelectTopic={handleSelectTopic}
      />

      <SelectTeacherModal
        key={isTeacherModalOpen ? "teacher-open" : "teacher-closed"}
        isOpen={isTeacherModalOpen}
        teachers={teachers}
        selectedTeacherId={selectedTeacher?.id}
        isLoading={isTeachersLoading}
        onClose={() => setIsTeacherModalOpen(false)}
        onSelectTeacher={handleSelectTeacher}
      />
    </MotionSection>
  );
}
