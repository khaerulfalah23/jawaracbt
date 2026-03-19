"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Building2, ClipboardList, LogOut } from "lucide-react";
import { useTakeExam } from "@/hooks/subjects/useTakeExam";
import { useStartExamAttempt } from "@/hooks/subjects/useStartExamAttempt";
import { useSubmitExamAnswer } from "@/hooks/subjects/useSubmitExamAnswer";
import { useCompleteExamAttempt } from "@/hooks/subjects/useCompleteExamAttempt";
import { useStartQuestionTimer } from "@/hooks/subjects/useStartQuestionTimer";
import { TakeExamQuestionCard } from "@/components/subject-exams/take/TakeExamQuestionCard";
import type { SubmitExamAnswerInput } from "@/types/subjects/exams";
import { useCurrentUserProfile } from "@/hooks/users/useCurrentUserProfile";

type TakeExamClientProps = {
  examId: string;
  backHref: string;
};

type DraftAnswer = {
  selectedOptionId: string | null;
  answerText: string;
};

const emptyAnswer: DraftAnswer = {
  selectedOptionId: null,
  answerText: "",
};

type QuestionTimerProps = {
  durationSeconds: number;
  deadlineAt: string | null;
  onExpire: () => void;
};

const getRemainingFromDeadline = (deadlineAt: string | null) => {
  if (!deadlineAt) return 0;
  const deadlineMs = new Date(deadlineAt).getTime();
  if (Number.isNaN(deadlineMs)) return 0;
  return Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000));
};

function QuestionTimer({
  durationSeconds,
  deadlineAt,
  onExpire,
}: QuestionTimerProps) {
  // Local fallback start time (used until we have a server deadline).
  const fallbackStartedAtRef = useRef<number>(0);

  const [remainingSeconds, setRemainingSeconds] = useState(durationSeconds);
  const intervalRef = useRef<number | null>(null);
  const expiredRef = useRef(false);

  useEffect(() => {
    // Reset guard + fallback start time whenever we switch to a new question timer.
    expiredRef.current = false;
    fallbackStartedAtRef.current = Date.now();

    if (durationSeconds <= 0) return undefined;

    const tick = () => {
      const nextRemaining = deadlineAt
        ? getRemainingFromDeadline(deadlineAt)
        : Math.max(
            0,
            durationSeconds -
              Math.floor((Date.now() - fallbackStartedAtRef.current) / 1000),
          );

      setRemainingSeconds(nextRemaining);
      if (nextRemaining <= 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpire();
        if (intervalRef.current) {
          window.clearInterval(intervalRef.current);
          intervalRef.current = null;
        }
      }
    };

    // Run once immediately (async) so refresh + expired deadline redirects right away.
    window.setTimeout(tick, 0);
    intervalRef.current = window.setInterval(tick, 1000);

    return () => {
      if (intervalRef.current) {
        window.clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [deadlineAt, durationSeconds, onExpire]);

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const timerSecondsLabel = seconds.toString().padStart(2, "0");
  const timerMinutesLabel = minutes.toString();
  const circumference = 2 * Math.PI * 30;
  const progressOffset =
    durationSeconds > 0
      ? circumference * (1 - remainingSeconds / durationSeconds)
      : circumference;

  return (
    <div className="relative w-20 h-20">
      <svg className="w-20 h-20 transform -rotate-90" viewBox="0 0 80 80">
        <circle
          cx="40"
          cy="40"
          r="30"
          stroke="#e5e7eb"
          strokeWidth="8"
          fill="none"
          className="opacity-30"
        />
        <circle
          cx="40"
          cy="40"
          r="30"
          stroke="#EF3F09"
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={progressOffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-linear"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-lg font-bold text-brand-dark">
          {timerMinutesLabel}
        </span>
        <span className="text-xs text-gray-500">{timerSecondsLabel}</span>
      </div>
    </div>
  );
}

export function TakeExamClient({ examId, backHref }: TakeExamClientProps) {
  const router = useRouter();
  const { data, isError, error: loadError } = useTakeExam(examId);
  const { submit: startAttempt } = useStartExamAttempt(examId);
  const {
    submit: submitAnswer,
    isSubmitting,
    errorMessage,
  } = useSubmitExamAnswer(examId);
  const { submit: completeAttempt, isSubmitting: isCompleting } =
    useCompleteExamAttempt(examId);
  const { submit: startQuestionTimer } = useStartQuestionTimer(examId);
  const { data: profile } = useCurrentUserProfile();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [draftOverrides, setDraftOverrides] = useState<
    Record<string, DraftAnswer>
  >({});
  const [localError, setLocalError] = useState<string | null>(null);
  const hasStartedRef = useRef(false);
  const startedTimersRef = useRef<Set<string>>(new Set());
  const autoCompleteRef = useRef(false);

  const questions = data?.questions ?? [];
  const totalQuestions = questions.length;
  const safeIndex = totalQuestions
    ? Math.min(currentIndex, totalQuestions - 1)
    : 0;
  const currentQuestion = questions[safeIndex];

  useEffect(() => {
    if (!data || hasStartedRef.current) return;
    if (data.attempt) return;
    hasStartedRef.current = true;
    void startAttempt();
  }, [data, startAttempt]);

  const serverDrafts = useMemo(() => {
    if (!data || data.answers.length === 0) return {};
    return data.answers.reduce<Record<string, DraftAnswer>>((acc, answer) => {
      acc[answer.questionId] = {
        selectedOptionId: answer.selectedOptionId ?? null,
        answerText: answer.answerText ?? "",
      };
      return acc;
    }, {});
  }, [data]);

  const draftAnswers = useMemo(
    () => ({ ...serverDrafts, ...draftOverrides }),
    [serverDrafts, draftOverrides],
  );
  const answerTimers = useMemo(() => {
    if (!data || data.answers.length === 0) return {};
    return data.answers.reduce<
      Record<string, { startedAt: string | null; deadlineAt: string | null }>
    >((acc, answer) => {
      acc[answer.questionId] = {
        startedAt: answer.startedAt ?? null,
        deadlineAt: answer.deadlineAt ?? null,
      };
      return acc;
    }, {});
  }, [data]);
  const currentTimer = currentQuestion
    ? answerTimers[currentQuestion.id]
    : null;

  useEffect(() => {
    if (!currentQuestion) return;
    if ((currentQuestion.timerSeconds ?? 0) <= 0) return;
    if (currentTimer?.deadlineAt) return;
    if (startedTimersRef.current.has(currentQuestion.id)) return;
    startedTimersRef.current.add(currentQuestion.id);
    void startQuestionTimer(currentQuestion.id);
  }, [
    currentQuestion,
    currentTimer?.deadlineAt,
    startQuestionTimer,
  ]);

  const currentDraft = currentQuestion
    ? (draftAnswers[currentQuestion.id] ?? emptyAnswer)
    : emptyAnswer;

  const isMultipleChoice = currentQuestion?.type === "multiple_choice";
  const hasAnswer = currentQuestion
    ? isMultipleChoice
      ? Boolean(currentDraft.selectedOptionId)
      : currentDraft.answerText.trim().length > 0
    : false;

  const handleSelectOption = (optionId: string) => {
    if (!currentQuestion) return;
    setDraftOverrides((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selectedOptionId: optionId,
        answerText: "",
      },
    }));
  };

  const handleChangeText = (value: string) => {
    if (!currentQuestion) return;
    setDraftOverrides((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        selectedOptionId: null,
        answerText: value,
      },
    }));
  };

  const handleSave = async (advance = false) => {
    if (!currentQuestion) return false;
    if (!hasAnswer) {
      if (advance && safeIndex < totalQuestions - 1) {
        setLocalError(null);
        setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1));
        return true;
      }
      setLocalError("Please answer the question before saving.");
      return false;
    }

    setLocalError(null);
    const payload: SubmitExamAnswerInput = {
      examId,
      questionId: currentQuestion.id,
      selectedOptionId: currentDraft.selectedOptionId,
      answerText: currentDraft.answerText.trim() || null,
    };

    const result = await submitAnswer(payload);

    if (result?.success) {
      if (advance) {
        setCurrentIndex((prev) => Math.min(prev + 1, questions.length - 1));
      }
      return true;
    }
    return false;
  };

  const handleQuit = () => {
    router.push(backHref);
  };

  const isLastQuestion =
    totalQuestions > 0 && safeIndex === totalQuestions - 1;

  const handleComplete = useCallback(async () => {
    if (autoCompleteRef.current) return;
    autoCompleteRef.current = true;
    const result = await completeAttempt();
    if (result?.success) {
      router.push(`${backHref}/${examId}/finish`);
      return;
    }
    autoCompleteRef.current = false;
  }, [backHref, completeAttempt, examId, router]);

  const handleTimerExpire = useCallback(() => {
    if (isLastQuestion) {
      void handleComplete();
      return;
    }
    if (safeIndex < totalQuestions - 1) {
      setCurrentIndex((prev) => Math.min(prev + 1, totalQuestions - 1));
    }
  }, [handleComplete, isLastQuestion, safeIndex, totalQuestions]);

  const handleSubmit = async () => {
    if (!currentQuestion) return;
    if (isLastQuestion) {
      const saved = await handleSave(false);
      if (saved) {
        await handleComplete();
      }
      return;
    }

    await handleSave(true);
  };

  const submitLabel = isLastQuestion ? "Submit & Finish" : "Submit & Next";

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-32">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-3">
          <div className="flex items-center justify-between relative">
            <div className="flex items-center">
              <button
                type="button"
                onClick={handleQuit}
                className="cursor-pointer flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-[12px] hover:border-red-500 hover:text-red-600 transition-all duration-300"
              >
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Quit</span>
              </button>
            </div>

            <div className="flex items-center gap-4 absolute left-1/2 transform -translate-x-1/2">
              <div className="w-14 h-14 relative flex items-center justify-center">
                <div className="w-14 h-14 absolute bg-[#EF3F09] rounded-full"></div>
                <Building2 className="w-7 h-7 text-white relative z-10" />
              </div>
              <div>
                <h1 className="text-brand-dark text-lg font-bold">JawaraCBT</h1>
                <p className="text-brand-dark text-xs font-normal">
                  Final Examination
                </p>
              </div>
            </div>

            <div className="flex items-center">
              <QuestionTimer
                key={`${currentQuestion?.id ?? "empty"}:${currentQuestion?.timerSeconds ?? 0}:${currentTimer?.deadlineAt ?? "none"}`}
                durationSeconds={currentQuestion?.timerSeconds ?? 0}
                deadlineAt={currentTimer?.deadlineAt ?? null}
                onExpire={handleTimerExpire}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 border border-gray-200 rounded-[20px] mt-[50px] bg-white h-fit space-y-8">
        {localError || errorMessage || isError ? (
          <div className="rounded-[14px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4" />
            <span>
              {localError ??
                errorMessage ??
                (loadError instanceof Error
                  ? loadError.message
                  : "Failed to load exam data.")}
            </span>
          </div>
        ) : null}

        {currentQuestion ? (
          <TakeExamQuestionCard
            question={currentQuestion}
            questionNumber={totalQuestions ? safeIndex + 1 : 0}
            totalQuestions={totalQuestions}
            answerText={currentDraft.answerText}
            selectedOptionId={currentDraft.selectedOptionId}
            onSelectOption={handleSelectOption}
            onChangeText={handleChangeText}
            submitLabel={submitLabel}
            onSubmit={handleSubmit}
            submitDisabled={isSubmitting || isCompleting}
          />
        ) : (
          <div className="rounded-[20px] border border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
            No questions available for this exam.
          </div>
        )}
      </main>

      <footer className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 py-4 z-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 relative flex items-center justify-center rounded-full bg-[#EF3F09]">
                <ClipboardList className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-brand-dark text-base font-bold">
                  {data?.exam.title ?? "Exam"}
                </h3>
                <p className="text-gray-500 text-sm">
                  {data?.exam.subjectName ?? "Subject"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-brand-dark text-base font-bold">
                {profile?.name ?? "Student"}
              </p>
              <p className="text-gray-500 text-sm">{profile?.email ?? "-"}</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
