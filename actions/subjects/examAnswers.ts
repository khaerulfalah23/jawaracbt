"use server";

import {
  getExamAnswersSchema,
  gradeEssayAnswerSchema,
} from "@/schemas/subjects/examAnswers";
import { getExamAnswers } from "@/lib/subjects/exams/getExamAnswers";
import { gradeEssayAnswer } from "@/lib/subjects/exams/gradeEssayAnswer";
import { createClient } from "@/lib/supabase/server";
import { getPermissionsFromHeaders } from "@/lib/auth/permissions/getPermissionsFromHeaders";
import { hasPermission } from "@/lib/auth/permissions/permissions";
import type {
  GetExamAnswersInput,
  GetExamAnswersResult,
  GradeEssayAnswerInput,
  GradeEssayAnswerResult,
} from "@/types/subjects/exams";

const canViewResults = (permissions: string[]) =>
  hasPermission(permissions, "exams.view") ||
  hasPermission(permissions, "results.view");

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

export async function getExamAnswersAction(
  input: GetExamAnswersInput,
): Promise<GetExamAnswersResult> {
  const parsed = getExamAnswersSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid exam ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!canViewResults(permissions)) {
      return {
        success: false,
        message: "You do not have permission to view these results.",
      };
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: "User not authenticated.",
      };
    }

    const isViewingOtherStudent =
      parsed.data.studentId && parsed.data.studentId !== user.id;

    if (isViewingOtherStudent && !hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to view this student's answers.",
      };
    }

    const data = await getExamAnswers(
      parsed.data.examId,
      parsed.data.studentId ?? null,
    );
    return {
      success: true,
      data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load exam answers.";
    return {
      success: false,
      message,
    };
  }
}

export async function gradeEssayAnswerAction(
  input: GradeEssayAnswerInput,
): Promise<GradeEssayAnswerResult> {
  const parsed = gradeEssayAnswerSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid grading input.",
      fieldErrors: toFieldErrors<GradeEssayAnswerInput>(
        parsed.error.flatten(),
      ),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to grade answers.",
      };
    }

    await gradeEssayAnswer(parsed.data);
    return {
      success: true,
      questionId: parsed.data.questionId,
      message: "Grading saved successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to save grading.";
    return {
      success: false,
      message,
    };
  }
}
