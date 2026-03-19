"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle,
  ClipboardCheck,
  Clock,
  Printer,
  Star,
  UserCheck,
} from "lucide-react";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import { useExamAnswers } from "@/hooks/subjects/useExamAnswers";
import { useGradeEssayAnswer } from "@/hooks/subjects/useGradeEssayAnswer";
import { useCurrentUserProfile } from "@/hooks/users/useCurrentUserProfile";
import type { ExamAnswerQuestion } from "@/types/subjects/exams";

type ExamAnswersClientProps = {
  examId: string;
  backHref: string;
  studentId?: string;
  canGrade?: boolean;
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatDuration = (seconds?: number | null) => {
  if (!seconds || seconds <= 0) return "-";
  const totalMinutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  if (totalMinutes < 60) {
    return remainingSeconds > 0
      ? `${totalMinutes}m ${remainingSeconds}s`
      : `${totalMinutes}m`;
  }
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
};

const formatScore = (pointsEarned?: number | null, maxPoints?: number) => {
  if (pointsEarned === null || pointsEarned === undefined) {
    return "Pending";
  }
  return `${pointsEarned}/${maxPoints ?? 0} pts`;
};

const getCompletionBadge = (isCompleted: boolean) =>
  isCompleted ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800";

const getResultBadge = (isCompleted: boolean) =>
  isCompleted ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600";

const getAnswerBadgeStyles = (status: "correct" | "incorrect" | "pending") => {
  if (status === "correct") {
    return "bg-[#276874]/20 text-[#0C1C3C]";
  }
  if (status === "incorrect") {
    return "bg-[#EF3F09]/20 text-[#0C1C3C]";
  }
  return "bg-gray-100 text-gray-600";
};

export function ExamAnswersClient({
  examId,
  backHref,
  studentId,
  canGrade = false,
}: ExamAnswersClientProps) {
  const { data, isLoading, isError, error } = useExamAnswers(
    examId,
    studentId,
  );
  const { data: profile } = useCurrentUserProfile();
  const targetStudentId = studentId ?? data?.student?.id ?? null;
  const { submit, isSaving } = useGradeEssayAnswer(examId, targetStudentId);
  const [gradeDrafts, setGradeDrafts] = useState<Record<string, string>>({});
  const [gradeErrors, setGradeErrors] = useState<Record<string, string>>({});
  const [savedQuestionId, setSavedQuestionId] = useState<string | null>(null);

  const handleGradeChange = (questionId: string, value: string) => {
    setGradeDrafts((prev) => ({ ...prev, [questionId]: value }));
    setGradeErrors((prev) => ({ ...prev, [questionId]: "" }));
  };

  const handleSaveGrade = async (question: ExamAnswerQuestion) => {
    const raw = gradeDrafts[question.id];
    const fallback = question.pointsEarned ?? 0;
    const parsed = Number(raw ?? fallback);
    const normalized = Number.isNaN(parsed) ? 0 : parsed;
    if (normalized > question.points) {
      setGradeErrors((prev) => ({
        ...prev,
        [question.id]: `Max ${question.points} pts`,
      }));
      return;
    }
    const clamped = Math.max(0, normalized);
    const result = await submit(question.id, clamped);
    if (result?.success) {
      setSavedQuestionId(question.id);
      window.setTimeout(() => {
        setSavedQuestionId((current) =>
          current === question.id ? null : current,
        );
      }, 1500);
    }
  };

  const summary = useMemo(() => {
    const questions = data?.questions ?? [];
    const attempt = data?.attempt;
    const totalPoints = data?.exam.totalPoints ?? 0;
    const earnedPoints = questions.reduce(
      (sum, question) => sum + (question.pointsEarned ?? 0),
      0,
    );
    const correctCount = questions.filter(
      (question) => question.isCorrect === true,
    ).length;
    const answeredCount =
      attempt?.answeredQuestions ??
      questions.filter(
        (question) =>
          question.studentAnswerText ||
          question.options.some((option) => option.isSelected),
      ).length;
    const totalQuestions =
      attempt?.totalQuestions ?? data?.questions.length ?? 0;

    const startedAt = attempt?.attemptStartedAt;
    const completedAt = attempt?.completedAt;
    const timeTakenSeconds =
      startedAt && completedAt
        ? Math.max(
            0,
            Math.floor(
              (new Date(completedAt).getTime() -
                new Date(startedAt).getTime()) /
                1000,
            ),
          )
        : null;
    const totalDurationSeconds = data?.exam.totalDurationSeconds ?? 0;
    const timeTakenLabel = totalDurationSeconds
      ? `${formatDuration(timeTakenSeconds)} / ${formatDuration(
          totalDurationSeconds,
        )}`
      : formatDuration(timeTakenSeconds);

    return {
      totalPoints,
      earnedPoints,
      correctCount,
      answeredCount,
      totalQuestions,
      timeTakenLabel,
      durationLabel: formatDuration(timeTakenSeconds),
      completionBadge: getCompletionBadge(Boolean(attempt?.isCompleted)),
      resultBadge: getResultBadge(Boolean(attempt?.isCompleted)),
    };
  }, [data]);

  if (isLoading) {
    return (
      <MotionSection as="main" className="main-content flex-1 p-5 bg-white">
        <div className="mx-auto w-full max-w-none">
          <div className="bg-white rounded-[20px] border border-gray-200 p-6 text-center text-sm text-gray-500">
            Loading exam answers...
          </div>
        </div>
      </MotionSection>
    );
  }

  if (isError || !data) {
    return (
      <MotionSection as="main" className="main-content flex-1 p-5 bg-white">
        <div className="mx-auto w-full max-w-none">
          <div className="bg-white rounded-[20px] border border-gray-200 p-6 text-center text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load exam answers."}
          </div>
        </div>
      </MotionSection>
    );
  }

  const studentProfile = data?.student ?? profile ?? null;
  const studentName = studentProfile?.name ?? "Student";
  const studentEmail = studentProfile?.email ?? "-";
  const studentAvatar = studentProfile?.avatarUrl ?? null;
  const completionLabel = data.attempt?.isCompleted
    ? "Completed"
    : "In Progress";
  const resultLabel = data.attempt?.isCompleted ? "Scored" : "Pending";

  return (
    <MotionSection as="main" className="main-content flex-1 p-5 bg-white">
      <div className="mx-auto w-full max-w-none">
        <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between px-2">
            <div className="flex items-center gap-4">
              <div className="w-20 h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
                <UserCheck className="w-10 h-10 text-[#0C1C3C] relative z-10" />
              </div>
              <div>
                <h1 className="text-brand-dark text-2xl sm:text-3xl font-extrabold mb-2">
                  {studentName} - Exam Answers
                </h1>
                <p className="text-brand-dark text-base font-normal">
                  Review your responses for {data.exam.title}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={backHref}
                className="px-4 py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4 text-[#0C1C3C]" />
                <span className="text-[#0C1C3C]">Back to Exams</span>
              </Link>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center gap-2"
              >
                <Printer className="w-4 h-4 text-[#0C1C3C]" />
                <span className="text-[#0C1C3C]">Print</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="mb-4">
              <h3 className="text-brand-dark text-lg font-bold ml-5">
                Student Information
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-6 py-6">
              <div className="flex items-center gap-4 mb-4">
                {studentAvatar ? (
                  <Image
                    src={studentAvatar}
                    alt={studentName}
                    width={64}
                    height={64}
                    unoptimized
                    className="w-16 h-16 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600">
                    {studentName.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="flex-1">
                  <h4 className="text-brand-dark text-lg font-bold mb-1">
                    {studentName}
                  </h4>
                  <p className="text-gray-500 text-sm mb-2">{studentEmail}</p>
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${summary.completionBadge}`}
                    >
                      {completionLabel}
                    </span>
                    <span
                      className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${summary.resultBadge}`}
                    >
                      {resultLabel}
                    </span>
                  </div>
                </div>
              </div>
              <div className="border-t border-gray-200 pt-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500 mb-1">Submission Time</p>
                    <p className="text-brand-dark font-semibold">
                      {formatDateTime(data.attempt?.completedAt)}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-500 mb-1">Time Taken</p>
                    <p className="text-brand-dark font-semibold">
                      {summary.timeTakenLabel}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="mb-4">
              <h3 className="text-brand-dark text-lg font-bold ml-5">
                Performance Overview
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-6 py-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden mx-auto mb-3">
                    <div className="w-full h-full absolute bg-[#C5E151] rounded-[22px]" />
                    <Star className="w-8 h-8 text-[#0C1C3C] relative z-10" />
                  </div>
                  <p className="text-brand-dark text-2xl font-extrabold">
                    {summary.earnedPoints}
                  </p>
                  <p className="text-gray-500 text-sm">Total Score</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden mx-auto mb-3">
                    <div className="w-full h-full absolute bg-[#82D9D7] rounded-[22px]" />
                    <ClipboardCheck className="w-8 h-8 text-[#0C1C3C] relative z-10" />
                  </div>
                  <p className="text-brand-dark text-2xl font-extrabold">
                    {summary.answeredCount}/{summary.totalQuestions}
                  </p>
                  <p className="text-gray-500 text-sm">Questions</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden mx-auto mb-3">
                    <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[22px]" />
                    <CheckCircle className="w-8 h-8 text-[#0C1C3C] relative z-10" />
                  </div>
                  <p className="text-brand-dark text-2xl font-extrabold">
                    {summary.correctCount}
                  </p>
                  <p className="text-gray-500 text-sm">Correct</p>
                </div>
                <div className="text-center">
                  <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden mx-auto mb-3">
                    <div className="w-full h-full absolute bg-[#D8B0FF] rounded-[22px]" />
                    <Clock className="w-8 h-8 text-[#0C1C3C] relative z-10" />
                  </div>
                  <p className="text-brand-dark text-2xl font-extrabold">
                    {summary.durationLabel}
                  </p>
                  <p className="text-gray-500 text-sm">Duration</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-[50px]">
          <div className="mb-4">
            <h3 className="text-brand-dark text-lg font-bold ml-5">
              Questions & Answers Review
            </h3>
          </div>
          <div className="bg-white rounded-[20px] px-6 py-6">
            <div className="space-y-6">
              {data.questions.map((question) => (
                <QuestionAnswerCard
                  key={question.id}
                  question={question}
                  canGrade={canGrade}
                  gradeValue={
                    gradeDrafts[question.id] ??
                    String(question.pointsEarned ?? 0)
                  }
                  gradeError={gradeErrors[question.id]}
                  isSaving={isSaving}
                  isSaved={savedQuestionId === question.id}
                  onGradeChange={(value) => handleGradeChange(question.id, value)}
                  onSave={() => handleSaveGrade(question)}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </MotionSection>
  );
}

function QuestionAnswerCard({
  question,
  canGrade,
  gradeValue,
  gradeError,
  isSaving,
  isSaved,
  onGradeChange,
  onSave,
}: {
  question: ExamAnswerQuestion;
  canGrade: boolean;
  gradeValue: string;
  gradeError?: string;
  isSaving: boolean;
  isSaved: boolean;
  onGradeChange: (value: string) => void;
  onSave: () => void;
}) {
  const typeLabel =
    question.type === "multiple_choice" ? "Multiple Choice" : "Essay";
  const selectedOption = question.options.find((option) => option.isSelected);
  const correctOption = question.options.find((option) => option.isCorrect);
  const hasAnswer =
    Boolean(question.studentAnswerText?.trim()) || Boolean(selectedOption);
  const isEssay = question.type === "essay";
  const maxPoints = question.points;
  const pointsEarned =
    question.pointsEarned === null || question.pointsEarned === undefined
      ? null
      : question.pointsEarned;
  const displayPointsEarned = hasAnswer ? (pointsEarned ?? 0) : 0;

  const status: "correct" | "incorrect" | "pending" = !hasAnswer
    ? "incorrect"
    : pointsEarned === null
      ? "pending"
      : question.isCorrect
        ? "correct"
        : "incorrect";

  const studentAnswerLabel = selectedOption
    ? `${selectedOption.label}. ${selectedOption.text}`
    : "No answer provided";

  const statusText = !hasAnswer
    ? isEssay
      ? ""
      : "Question not answer within time limit"
    : isEssay
      ? ``
      : pointsEarned === null
        ? "Awaiting grading"
        : question.isCorrect
          ? "Correct - Full points awarded"
          : correctOption
            ? `Incorrect - Correct answer is ${correctOption.label}. ${correctOption.text}`
            : "Incorrect";

  return (
    <div className="border border-[#DCDEDD] rounded-[16px] p-6">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-8 h-8 rounded-full bg-[#EF3F09] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-sm font-bold">
            {question.number}
          </span>
        </div>
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-block px-2 py-1 bg-[#82D9D7]/20 text-[#0C1C3C] text-xs font-semibold rounded-full">
              {typeLabel}
            </span>
            <span className="inline-block px-2 py-1 bg-[#276874]/20 text-[#0C1C3C] text-xs font-semibold rounded-full">
              {question.points} points
            </span>
          </div>
          <h4 className="text-brand-dark text-base font-semibold mb-4">
            {question.text}
          </h4>

          {question.type === "multiple_choice" ? (
            <div className="grid grid-cols-1 gap-3 mb-4">
              {question.options.map((option) => {
                const isSelected = option.isSelected;
                const isCorrect = option.isCorrect;
                const optionClass = isCorrect
                  ? "border-2 border-[#276874] bg-[#276874]/10"
                  : isSelected
                    ? "border-2 border-[#EF3F09] bg-[#EF3F09]/10"
                    : "border border-gray-200 bg-gray-50";
                const optionTextClass =
                  isCorrect || isSelected
                    ? "text-[#0C1C3C] font-semibold"
                    : "text-gray-700";
                const suffix = isCorrect
                  ? " (Correct Answer)"
                  : isSelected
                    ? " (Student Selected)"
                    : "";

                return (
                  <div
                    key={option.id}
                    className={`p-3 rounded-[12px] ${optionClass}`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-sm font-semibold w-6 ${optionTextClass}`}
                      >
                        {option.label}.
                      </span>
                      <span className={`text-sm ${optionTextClass}`}>
                        {option.text}
                        {suffix}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mb-4">
              <p className="text-gray-700 text-sm font-semibold mb-2">
                Student&apos;s Answer:
              </p>
              <div className="bg-gray-50 border border-gray-200 rounded-[12px] p-4">
                <p className="text-gray-800 text-sm leading-relaxed">
                  {question.studentAnswerText?.trim() ||
                    "No answer provided - Question not answered within time limit"}
                </p>
              </div>
            </div>
          )}

          {canGrade && question.type === "essay" && hasAnswer ? (
            <div className="bg-[#276874]/10 border border-[#276874]/30 rounded-[12px] p-4 mb-4">
              <div className="flex items-center justify-between mb-4">
                <h5 className="text-[#0C1C3C] font-semibold">
                  Teacher Grading
                </h5>
                <span className="bg-[#276874]/20 text-[#0C1C3C] text-sm px-3 py-1 rounded-full font-bold">
                  {gradeValue}/{question.points} pts
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-[#0C1C3C] text-sm font-semibold mb-2">
                    Points Earned
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={question.points}
                    value={gradeValue}
                    onChange={(event) => onGradeChange(event.target.value)}
                    className="w-full px-3 py-2 border border-[#276874]/50 rounded-[8px] focus:border-[#276874] transition-all duration-300"
                  />
                  {gradeError ? (
                    <p className="text-xs text-red-600 mt-2">{gradeError}</p>
                  ) : null}
                </div>
                <div>
                  <label className="block text-[#0C1C3C] text-sm font-semibold mb-2">
                    Max Points
                  </label>
                  <input
                    type="text"
                    value={question.points}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-[8px] bg-gray-100 text-gray-600"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onSave}
                  disabled={isSaving}
                  className="px-4 py-2 bg-[#276874] text-white rounded-[8px] font-medium hover:bg-[#276874]/80 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Save Grading
                </button>
                {isSaved ? (
                  <span className="text-[#276874] text-sm font-medium">
                    Saved
                  </span>
                ) : null}
              </div>
            </div>
          ) : null}

          <div
            className={`border rounded-[12px] p-4 ${
              status === "correct"
                ? "bg-[#276874]/10 border-[#276874]/30"
                : status === "incorrect"
                  ? "bg-[#EF3F09]/10 border-[#EF3F09]/30"
                  : "bg-gray-100 border-gray-200"
            }`}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[#0C1C3C] text-sm font-semibold mb-1">
                  {hasAnswer
                    ? isEssay
                      ? "Graded by Teacher"
                      : `Your Selection: ${studentAnswerLabel}`
                    : isEssay
                      ? "Not Answered"
                      : "Your Selection: No answer provided"}
                </p>
                <p className="text-[#0C1C3C]/70 text-xs">{statusText}</p>
              </div>
              <span
                className={`text-sm px-3 py-1 rounded-full font-bold ${getAnswerBadgeStyles(
                  status,
                )}`}
              >
                {formatScore(displayPointsEarned, question.points)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
