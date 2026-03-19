"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import Toast from "@/components/modals/Toast";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import QuestionModal from "@/components/modals/QuestionModal";
import type { QuestionFormData } from "@/components/modals/QuestionModal";
import { useCreateExamQuestion } from "@/hooks/subjects/useCreateExamQuestion";
import {
  examQuestionDetailQueryKey,
  fetchExamQuestionDetail,
} from "@/hooks/subjects/useExamQuestionDetail";
import { useDeleteExamQuestion } from "@/hooks/subjects/useDeleteExamQuestion";
import { useUpdateExamQuestion } from "@/hooks/subjects/useUpdateExamQuestion";
import { useSubjectExamOverview } from "@/hooks/subjects/useSubjectExamOverview";
import { ChevronRight } from "lucide-react";
import { SubjectExamDetailHeader } from "@/components/subject-exams/detail/SubjectExamDetailHeader";
import { SubjectExamStatsGrid } from "@/components/subject-exams/detail/SubjectExamStatsGrid";
import { SubjectExamSubjectCard } from "@/components/subject-exams/detail/SubjectExamSubjectCard";
import { SubjectExamTeacherCard } from "@/components/subject-exams/detail/SubjectExamTeacherCard";
import { SubjectExamTabs } from "@/components/subject-exams/detail/SubjectExamTabs";

type SubjectExamDetailClientProps = {
  subjectId: string;
  examId: string;
  basePath?: string;
  canManage?: boolean;
};

export function SubjectExamDetailClient({
  subjectId,
  examId,
  basePath = "/dashboard/subjects",
  canManage = true,
}: SubjectExamDetailClientProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error } = useSubjectExamOverview(examId);
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [questionModalMode, setQuestionModalMode] = useState<
    "create" | "edit"
  >("create");
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(
    null,
  );
  const [questionInitialData, setQuestionInitialData] = useState<
    Partial<QuestionFormData> | undefined
  >(undefined);
  const [isDeleteQuestionModalOpen, setIsDeleteQuestionModalOpen] =
    useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<{
    id: string;
    text: string;
  } | null>(null);
  const {
    submit: submitQuestion,
    isSubmitting: isQuestionSubmitting,
    toast,
    closeToast,
  } = useCreateExamQuestion(examId);
  const {
    submit: submitQuestionUpdate,
    isSubmitting: isUpdatingQuestion,
    toast: updateToast,
    closeToast: closeUpdateToast,
  } = useUpdateExamQuestion(examId);
  const {
    submit: submitQuestionDelete,
    isDeleting: isDeletingQuestion,
    toast: deleteToast,
    closeToast: closeDeleteToast,
  } = useDeleteExamQuestion(examId);

  const handleBack = () => {
    router.push(`${basePath}/${subjectId}/exams`);
  };

  const handleEdit = () => {
    router.push(`${basePath}/${subjectId}/exams/${examId}/edit`);
  };

  const handleAddQuestion = () => {
    if (!canManage) return;
    setQuestionModalMode("create");
    setEditingQuestionId(null);
    setQuestionInitialData(undefined);
    setIsQuestionModalOpen(true);
  };

  const handleEditQuestion = async (questionId: string) => {
    if (!canManage) return;

    const detail = await queryClient.fetchQuery({
      queryKey: examQuestionDetailQueryKey(questionId),
      queryFn: () => fetchExamQuestionDetail(questionId),
    });

    setQuestionInitialData({
      questionText: detail.questionText,
      questionType: detail.questionType,
      points: detail.points,
      timer: detail.timerMinutes,
      optionA: detail.optionA,
      optionB: detail.optionB,
      optionC: detail.optionC,
      optionD: detail.optionD,
      correctAnswer: detail.correctAnswer,
    });
    setEditingQuestionId(questionId);
    setQuestionModalMode("edit");
    setIsQuestionModalOpen(true);
  };

  const handleDeleteQuestion = (questionId: string) => {
    if (!canManage) return;
    const questionText =
      data?.questions.find((question) => question.id === questionId)?.text ??
      "this question";
    setQuestionToDelete({ id: questionId, text: questionText });
    setIsDeleteQuestionModalOpen(true);
  };

  const handleCreateQuestion = async (payload: QuestionFormData) => {
    const result = await submitQuestion({
      examId,
      questionText: payload.questionText.trim(),
      questionType: payload.questionType,
      points: payload.points,
      timerMinutes: payload.timer,
      optionA: payload.optionA?.trim(),
      optionB: payload.optionB?.trim(),
      optionC: payload.optionC?.trim(),
      optionD: payload.optionD?.trim(),
      correctAnswer: payload.correctAnswer,
    });

    if (result?.success) {
      setIsQuestionModalOpen(false);
    }
  };

  const handleUpdateQuestion = async (payload: QuestionFormData) => {
    if (!editingQuestionId) return;

    const result = await submitQuestionUpdate({
      examId,
      questionId: editingQuestionId,
      questionText: payload.questionText.trim(),
      questionType: payload.questionType,
      points: payload.points,
      timerMinutes: payload.timer,
      optionA: payload.optionA?.trim(),
      optionB: payload.optionB?.trim(),
      optionC: payload.optionC?.trim(),
      optionD: payload.optionD?.trim(),
      correctAnswer: payload.correctAnswer,
    });

    if (result?.success) {
      setIsQuestionModalOpen(false);
    }
  };

  const handleViewStudentDetails = (studentId: string) => {
    router.push(`${basePath}/${subjectId}/exams/${examId}/students/${studentId}`);
  };

  const handleConfirmDeleteQuestion = async () => {
    if (!questionToDelete) return;
    const result = await submitQuestionDelete({
      examId,
      questionId: questionToDelete.id,
    });
    if (result?.success) {
      setIsDeleteQuestionModalOpen(false);
      setQuestionToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <MotionSection as="main" className="main-content flex-1 p-5">
        <div className="text-sm text-gray-500">Loading exam details...</div>
      </MotionSection>
    );
  }

  if (isError || !data) {
    return (
      <MotionSection as="main" className="main-content flex-1 p-5">
        <div className="text-sm text-red-600">
          {error instanceof Error ? error.message : "Failed to load exam."}
        </div>
      </MotionSection>
    );
  }

  if (data.subjectId !== subjectId) {
    return (
      <MotionSection as="main" className="main-content flex-1 p-5">
        <div className="text-sm text-red-600">
          Exam does not belong to this subject.
        </div>
      </MotionSection>
    );
  }

  return (
    <MotionSection as="main" className="main-content flex-1 p-5">
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <Toast
        show={updateToast.show}
        title={updateToast.title}
        message={updateToast.message}
        variant={updateToast.variant}
        onClose={closeUpdateToast}
      />
      <Toast
        show={deleteToast.show}
        title={deleteToast.title}
        message={deleteToast.message}
        variant={deleteToast.variant}
        onClose={closeDeleteToast}
      />
      <DeleteConfirmModal
        isOpen={isDeleteQuestionModalOpen}
        teacherName={questionToDelete?.text ?? ""}
        entityLabel="Question"
        isLoading={isDeletingQuestion}
        confirmLabel="Delete"
        onClose={() => {
          setIsDeleteQuestionModalOpen(false);
          setQuestionToDelete(null);
        }}
        onConfirm={handleConfirmDeleteQuestion}
      />
      <QuestionModal
        isOpen={isQuestionModalOpen}
        onClose={() => setIsQuestionModalOpen(false)}
        onSubmit={
          questionModalMode === "edit"
            ? handleUpdateQuestion
            : handleCreateQuestion
        }
        mode={questionModalMode}
        initialData={questionInitialData}
        isSubmitting={isQuestionSubmitting || isUpdatingQuestion}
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
            <span className="text-brand-dark font-medium">Exam Details</span>
          </nav>
        </div>

        <SubjectExamDetailHeader
          title={data.title}
          onBack={handleBack}
          onEdit={handleEdit}
          canManage={canManage}
        />

        <SubjectExamStatsGrid stats={data.stats} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 max-w-full lg:max-w-none">
          <SubjectExamSubjectCard subject={data.subject} />
          <SubjectExamTeacherCard teacher={data.teacher} />
        </div>

        <SubjectExamTabs
          questions={data.questions}
          students={data.students}
          totalPoints={data.stats.totalPoints}
          canManage={canManage}
          onAddQuestion={handleAddQuestion}
          onEditQuestion={handleEditQuestion}
          onDeleteQuestion={handleDeleteQuestion}
          onViewStudent={handleViewStudentDetails}
        />
      </div>
    </MotionSection>
  );
}
