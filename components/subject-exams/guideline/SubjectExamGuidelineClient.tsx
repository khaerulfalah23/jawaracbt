"use client";

import Image from "next/image";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  BookOpen,
  Building2,
  Clock,
  HelpCircle,
} from "lucide-react";
import { useSubjectExamDetail } from "@/hooks/subjects/useSubjectExamDetail";
import { useSubjectExamOverview } from "@/hooks/subjects/useSubjectExamOverview";
import { useCurrentUserProfile } from "@/hooks/users/useCurrentUserProfile";

type SubjectExamGuidelineClientProps = {
  examId: string;
  startBasePath?: string;
};

const instructions = [
  "Once you start the exam, the timer will begin counting down automatically.",
  "You cannot pause, restart, or go back to previous questions.",
  "Make sure you have a stable internet connection throughout the exam.",
];

export function SubjectExamGuidelineClient({
  examId,
  startBasePath = "/dashboard/schools/subjects",
}: SubjectExamGuidelineClientProps) {
  const router = useRouter();
  const {
    data: overview,
    isLoading,
    isError,
    error,
  } = useSubjectExamOverview(examId);
  const { data: detail } = useSubjectExamDetail(examId);
  const { data: profile } = useCurrentUserProfile();

  const description =
    detail?.about?.trim() || "No description is available for this exam yet.";

  const totalQuestions = overview?.questions.length ?? 0;
  const totalPoints = overview?.stats.totalPoints ?? 0;
  const durationLabel = overview?.stats.durationLabel ?? "-";
  const subjectName = overview?.subject.name ?? "Subject";
  const canStart =
    overview?.stats.status === "active" && Boolean(startBasePath);

  const studentName = profile?.name ?? "Student";
  const studentEmail = profile?.email ?? "-";
  const studentAvatar = profile?.avatarUrl;

  const handleCancel = () => {
    router.back();
  };

  const handleStartExam = () => {
    if (!overview) return;
    if (!startBasePath) return;
    router.push(
      `${startBasePath}/${overview.subjectId}/exams/${overview.examId}/start`,
    );
  };

  const headerTitle = useMemo(
    () => overview?.title ?? "Exam Guideline",
    [overview?.title],
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div className="bg-white rounded-[20px] border border-gray-200 p-6 text-center text-sm text-gray-500">
            Loading exam guideline...
          </div>
        </div>
      </div>
    );
  }

  if (isError || !overview) {
    return (
      <div className="min-h-screen bg-gray-100">
        <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
          <div className="bg-white rounded-[20px] border border-gray-200 p-6 text-center text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load exam guideline."}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 px-4 py-6 sm:px-6 sm:py-10">
        <div className="flex items-center justify-center mb-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-center gap-4">
              <div className="w-[72px] h-[72px] relative flex items-center justify-center">
                <div className="w-[72px] h-[72px] absolute bg-[#EF3F09] rounded-full" />
                <Building2 className="w-9 h-9 text-white relative z-10" />
              </div>
              <div>
                <p className="text-brand-dark text-2xl font-semibold">
                  JawaraCBT
                </p>
                <p className="text-gray-500 text-center text-sm">
                  Exam Guidelines
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-[20px] border border-gray-200 overflow-hidden">
          <div className="px-5 pt-6 pb-4 sm:px-6">
            <h1 className="text-brand-dark text-2xl font-bold mb-2">
              {headerTitle}
            </h1>
            <p className="text-gray-500 text-sm sm:text-base break-words">
              {description}
            </p>
          </div>

          <div className="px-5 pb-6 sm:px-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-[16px] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Duration</p>
                  <p className="text-brand-dark text-lg font-bold">
                    {durationLabel}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-[16px] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <HelpCircle className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Questions</p>
                  <p className="text-brand-dark text-lg font-bold">
                    {totalQuestions}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-[16px] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <Award className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Total Points</p>
                  <p className="text-brand-dark text-lg font-bold">
                    {totalPoints}
                  </p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-[16px] p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Subject</p>
                  <p className="text-brand-dark text-lg font-bold">
                    {subjectName}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-6">
            <div className="bg-gray-50 rounded-[16px] p-5">
              <h3 className="text-brand-dark text-base font-bold mb-4">
                Important Instructions
              </h3>

              <div className="flex items-start gap-3 mb-4">
                <div className="w-10 h-10 rounded-[12px] bg-yellow-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-brand-dark text-sm font-bold">
                    Read Carefully
                  </p>
                  <p className="text-gray-500 text-sm">
                    Follow these guidelines during your exam.
                  </p>
                </div>
              </div>

              <div className="space-y-3 ml-1">
                {instructions.map((instruction) => (
                  <div key={instruction} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-orange-500 mt-2 flex-shrink-0" />
                    <p className="text-brand-dark text-sm">{instruction}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="px-5 pb-6 sm:px-6">
            <div className="bg-gray-50 rounded-[16px] p-5">
              <h3 className="text-brand-dark text-base font-bold mb-4">
                Student Information
              </h3>

              <div className="flex flex-wrap items-center gap-3">
                {studentAvatar ? (
                  <div className="w-12 h-12 rounded-full overflow-hidden">
                    <Image
                      src={studentAvatar}
                      alt={studentName}
                      width={48}
                      height={48}
                      className="w-full h-full object-cover"
                      unoptimized
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-500">
                    {studentName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-brand-dark text-sm font-bold break-words">
                    {studentName}
                  </p>
                  <p className="text-gray-500 text-sm break-words">
                    {studentEmail}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="px-5 pb-8 sm:px-6">
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleCancel}
                className="cursor-pointer flex-1 px-6 py-3 border border-gray-300 text-brand-dark rounded-[12px] font-medium hover:border-[#EF3F09] hover:text-[#EF3F09] transition-all duration-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleStartExam}
                disabled={!canStart}
                className={`cursor-pointer flex-1 px-6 py-3 rounded-[12px] font-medium transition-all duration-300 ${
                  canStart
                    ? "bg-orange-600 text-white hover:bg-orange-700"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                Start Exam
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
