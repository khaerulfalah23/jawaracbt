"use server";

import {
  completeExamAttemptSchema,
  getTakeExamSchema,
  startExamAttemptSchema,
  startQuestionTimerSchema,
  submitExamAnswerSchema,
} from "@/schemas/subjects/examAttempts";
import { getTakeExam } from "@/lib/subjects/exams/getTakeExam";
import { startExamAttempt } from "@/lib/subjects/exams/startExamAttempt";
import { startQuestionTimer } from "@/lib/subjects/exams/startQuestionTimer";
import { submitExamAnswer } from "@/lib/subjects/exams/submitExamAnswer";
import { completeExamAttempt } from "@/lib/subjects/exams/completeExamAttempt";
import { getPermissionsFromHeaders } from "@/lib/auth/permissions/getPermissionsFromHeaders";
import { hasPermission } from "@/lib/auth/permissions/permissions";
import type {
  CompleteExamAttemptInput,
  CompleteExamAttemptResult,
  GetTakeExamInput,
  GetTakeExamResult,
  StartExamAttemptInput,
  StartExamAttemptResult,
  StartQuestionTimerInput,
  StartQuestionTimerResult,
  SubmitExamAnswerInput,
  SubmitExamAnswerResult,
} from "@/types/subjects/exams";

const toFieldErrors = <T extends Record<string, unknown>>(errors: {
  fieldErrors: Record<string, string[] | undefined>;
}) => {
  return Object.fromEntries(
    Object.entries(errors.fieldErrors).map(([key, value]) => [
      key,
      value?.[0] ?? "Invalid value",
    ]),
  ) as Partial<Record<keyof T, string>>;
};

const canTakeExam = (permissions: string[]) =>
  hasPermission(permissions, "exams.take") ||
  hasPermission(permissions, "exams.manage");

export async function getTakeExamAction(
  input: GetTakeExamInput,
): Promise<GetTakeExamResult> {
  const parsed = getTakeExamSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid exam ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.view")) {
      return {
        success: false,
        message: "You do not have permission to view exams.",
      };
    }

    const data = await getTakeExam(parsed.data.examId);
    return {
      success: true,
      data,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to load exam.";
    return {
      success: false,
      message,
    };
  }
}

export async function startExamAttemptAction(
  input: StartExamAttemptInput,
): Promise<StartExamAttemptResult> {
  const parsed = startExamAttemptSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid exam ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!canTakeExam(permissions)) {
      return {
        success: false,
        message: "You do not have permission to start this exam.",
      };
    }

    const result = await startExamAttempt(parsed.data.examId);
    return {
      success: true,
      attemptId: result.attemptId,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to start exam.";
    return {
      success: false,
      message,
    };
  }
}

export async function submitExamAnswerAction(
  input: SubmitExamAnswerInput,
): Promise<SubmitExamAnswerResult> {
  const parsed = submitExamAnswerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your answer.",
      fieldErrors: toFieldErrors<SubmitExamAnswerInput>(
        parsed.error.flatten(),
      ),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!canTakeExam(permissions)) {
      return {
        success: false,
        message: "You do not have permission to submit answers.",
      };
    }

    await submitExamAnswer(parsed.data);
    return {
      success: true,
      questionId: parsed.data.questionId,
      message: "Answer saved successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save answer.";
    return {
      success: false,
      message,
    };
  }
}

export async function startQuestionTimerAction(
  input: StartQuestionTimerInput,
): Promise<StartQuestionTimerResult> {
  const parsed = startQuestionTimerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid question request.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!canTakeExam(permissions)) {
      return {
        success: false,
        message: "You do not have permission to start this question.",
      };
    }

    const result = await startQuestionTimer(
      parsed.data.examId,
      parsed.data.questionId,
    );

    return {
      success: true,
      startedAt: result.startedAt,
      deadlineAt: result.deadlineAt,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to start question timer.";
    return {
      success: false,
      message,
    };
  }
}

export async function completeExamAttemptAction(
  input: CompleteExamAttemptInput,
): Promise<CompleteExamAttemptResult> {
  const parsed = completeExamAttemptSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid exam ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!canTakeExam(permissions)) {
      return {
        success: false,
        message: "You do not have permission to submit this exam.",
      };
    }

    await completeExamAttempt(parsed.data.examId);
    return {
      success: true,
      message: "Exam submitted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to submit exam.";
    return {
      success: false,
      message,
    };
  }
}
