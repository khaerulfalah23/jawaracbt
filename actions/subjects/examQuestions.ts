"use server";

import {
  createExamQuestionSchema,
  deleteExamQuestionSchema,
  examQuestionDetailSchema,
  updateExamQuestionSchema,
} from "@/schemas/subjects/examQuestions";
import { createExamQuestion } from "@/lib/subjects/questions/createExamQuestion";
import { deleteExamQuestion } from "@/lib/subjects/questions/deleteExamQuestion";
import { getExamQuestionDetail } from "@/lib/subjects/questions/getExamQuestionDetail";
import { updateExamQuestion } from "@/lib/subjects/questions/updateExamQuestion";
import { getPermissionsFromHeaders } from "@/lib/auth/permissions/getPermissionsFromHeaders";
import { hasPermission } from "@/lib/auth/permissions/permissions";
import type {
  CreateExamQuestionInput,
  CreateExamQuestionResult,
  DeleteExamQuestionInput,
  DeleteExamQuestionResult,
  GetExamQuestionDetailInput,
  GetExamQuestionDetailResult,
  UpdateExamQuestionInput,
  UpdateExamQuestionResult,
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

export async function createExamQuestionAction(
  input: CreateExamQuestionInput,
): Promise<CreateExamQuestionResult> {
  const parsed = createExamQuestionSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<CreateExamQuestionInput>(
        parsed.error.flatten(),
      ),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to create questions.",
      };
    }

    const question = await createExamQuestion(parsed.data);
    return {
      success: true,
      questionId: question.id,
      message: "Question created successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create question.";
    return {
      success: false,
      message,
    };
  }
}

export async function getExamQuestionDetailAction(
  input: GetExamQuestionDetailInput,
): Promise<GetExamQuestionDetailResult> {
  const parsed = examQuestionDetailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid question ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.view")) {
      return {
        success: false,
        message: "You do not have permission to view questions.",
      };
    }

    const data = await getExamQuestionDetail(parsed.data.questionId);
    return {
      success: true,
      data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load question.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateExamQuestionAction(
  input: UpdateExamQuestionInput,
): Promise<UpdateExamQuestionResult> {
  const parsed = updateExamQuestionSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<UpdateExamQuestionInput>(
        parsed.error.flatten(),
      ),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to update questions.",
      };
    }

    await updateExamQuestion(parsed.data);
    return {
      success: true,
      questionId: parsed.data.questionId,
      message: "Question updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update question.";
    return {
      success: false,
      message,
    };
  }
}

export async function deleteExamQuestionAction(
  input: DeleteExamQuestionInput,
): Promise<DeleteExamQuestionResult> {
  const parsed = deleteExamQuestionSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid question ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to delete questions.",
      };
    }

    await deleteExamQuestion(parsed.data);
    return {
      success: true,
      questionId: parsed.data.questionId,
      message: "Question deleted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete question.";
    return {
      success: false,
      message,
    };
  }
}
