"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Toast from "@/components/modals/Toast";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import { SubjectExamCard } from "@/components/subject-exams/list/SubjectExamCard";
import { SubjectExamsHeader } from "@/components/subject-exams/list/SubjectExamsHeader";
import {
  SubjectExamsSummary,
  type SubjectExamsSummaryData,
} from "@/components/subject-exams/list/SubjectExamsSummary";
import { SubjectTeacherCard } from "@/components/subject-exams/list/SubjectTeacherCard";
import { useDeleteSubjectExam } from "@/hooks/subjects/useDeleteSubjectExam";
import { useSubjectExams } from "@/hooks/subjects/useSubjectExams";
import { ChevronRight } from "lucide-react";
import MotionSection from "@/components/dashboard/shared/MotionSection";

export type SubjectExamsClientProps = {
  subjectId: string;
  teacherId?: string;
  studentId?: string;
  canManage?: boolean;
  basePath?: string;
  guidelineBasePath?: string;
  startBasePath?: string;
};

export function SubjectExamsClient({
  subjectId,
  teacherId,
  studentId,
  canManage = false,
  basePath = "/dashboard/subjects",
  guidelineBasePath,
  startBasePath,
}: SubjectExamsClientProps) {
  const router = useRouter();
  const { data } = useSubjectExams({
    subjectId,
    teacherId,
    studentId,
  });
  const { submit, isDeleting, toast, closeToast } = useDeleteSubjectExam(
    subjectId,
    teacherId,
  );
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const exams = data?.exams ?? [];
  const subject = data?.subject;
  const teacher = data?.teacher;

  const safeSubject = useMemo<SubjectExamsSummaryData>(
    () => ({
      name: subject?.name ?? "Subject",
      imageUrl: subject?.imageUrl,
      category: subject?.category ?? "General",
      totalExams: subject?.totalExams ?? 0,
      activeExams: subject?.activeExams ?? 0,
    }),
    [subject],
  );

  const handleBack = () => {
    router.push(basePath);
  };

  const handleCreateExam = () => {
    router.push(`${basePath}/${subjectId}/exams/add-exam`);
  };

  const handleManageExam = (examId: string) => {
    router.push(`${basePath}/${subjectId}/exams/${examId}/detail`);
  };

  const handleEditExam = (examId: string) => {
    router.push(`${basePath}/${subjectId}/exams/${examId}/edit`);
  };

  const handleDeleteExam = (examId: string, examTitle: string) => {
    if (!canManage) return;
    setDeleteTarget({ id: examId, title: examTitle });
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const result = await submit(deleteTarget.id);
    if (result?.success) {
      setDeleteTarget(null);
    }
  };

  const handleGuideline = guidelineBasePath
    ? (examId: string) => {
        router.push(
          `${guidelineBasePath}/${subjectId}/exams/${examId}/guideline`,
        );
      }
    : undefined;

  const handleStartExam = startBasePath
    ? (examId: string) => {
        router.push(`${startBasePath}/${subjectId}/exams/${examId}/start`);
      }
    : guidelineBasePath
      ? (examId: string) => {
          router.push(
            `${guidelineBasePath}/${subjectId}/exams/${examId}/guideline`,
          );
        }
      : undefined;

  return (
    <MotionSection as="main" className="main-content flex-1 p-4 sm:p-5">
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        teacherName={deleteTarget?.title ?? ""}
        entityLabel="Exam"
        confirmLabel="Delete Exam"
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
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
            <span className="text-brand-dark font-medium">Subject Exams</span>
          </nav>
        </div>

        <SubjectExamsHeader
          canManage={canManage}
          onBack={handleBack}
          onCreate={handleCreateExam}
        />

        <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
          <div className="mb-4">
            <h3 className="text-brand-dark text-lg font-bold ml-5">
              Subject Final Exams
            </h3>
          </div>
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="bg-white rounded-[20px] px-4 sm:px-6 py-6 w-full lg:w-[calc(100%-284px)]">
              <SubjectExamsSummary subject={safeSubject} />

              <div className="mb-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between mb-4">
                  <h4 className="text-brand-dark text-lg font-bold">
                    Exams ({exams.length})
                  </h4>
                </div>

                {exams.length === 0 ? (
                  <div className="rounded-[12px] border border-dashed border-[#DCDEDD] p-6 text-center text-sm text-gray-500">
                    No exams created yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-4">
                    {exams.map((exam) => (
                      <SubjectExamCard
                        key={exam.id}
                        exam={exam}
                        canManage={canManage}
                        isDeleting={isDeleting}
                        onManage={handleManageExam}
                        onEdit={handleEditExam}
                        onDelete={handleDeleteExam}
                        onGuideline={handleGuideline}
                        onStart={handleStartExam}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="w-full lg:w-[280px] space-y-4">
              <SubjectTeacherCard teacher={teacher} />
            </div>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}
