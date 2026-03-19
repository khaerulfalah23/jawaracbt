"use server";

import {
  createSubjectExamSchema,
  deleteSubjectExamSchema,
  subjectExamDetailSchema,
  subjectExamOverviewSchema,
  updateSubjectExamSchema,
} from "@/schemas/subjects/exams";
import { createSubjectExam } from "@/lib/subjects/exams/createSubjectExam";
import { deleteSubjectExam } from "@/lib/subjects/exams/deleteSubjectExam";
import { getSubjectExamDetail } from "@/lib/subjects/exams/getSubjectExamDetail";
import { getSubjectExamOverview } from "@/lib/subjects/exams/getSubjectExamOverview";
import { updateSubjectExam } from "@/lib/subjects/exams/updateSubjectExam";
import { getPermissionsFromHeaders } from "@/lib/auth/permissions/getPermissionsFromHeaders";
import { hasPermission } from "@/lib/auth/permissions/permissions";
import type {
  CreateSubjectExamInput,
  CreateSubjectExamResult,
  DeleteSubjectExamInput,
  DeleteSubjectExamResult,
  GetSubjectExamDetailInput,
  GetSubjectExamDetailResult,
  GetSubjectExamOverviewInput,
  GetSubjectExamOverviewResult,
  UpdateSubjectExamInput,
  UpdateSubjectExamResult,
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

export async function createSubjectExamAction(
  input: CreateSubjectExamInput,
): Promise<CreateSubjectExamResult> {
  const parsed = createSubjectExamSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<CreateSubjectExamInput>(parsed.error.flatten()),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to create exams.",
      };
    }

    const exam = await createSubjectExam(parsed.data);
    return {
      success: true,
      examId: exam.id,
      message: "Exam created successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to create exam.";
    return {
      success: false,
      message,
    };
  }
}

export async function getSubjectExamDetailAction(
  input: GetSubjectExamDetailInput,
): Promise<GetSubjectExamDetailResult> {
  const parsed = subjectExamDetailSchema.safeParse(input);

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

    const detail = await getSubjectExamDetail(parsed.data.examId);
    return {
      success: true,
      data: detail,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load exam detail.";
    return {
      success: false,
      message,
    };
  }
}

export async function getSubjectExamOverviewAction(
  input: GetSubjectExamOverviewInput,
): Promise<GetSubjectExamOverviewResult> {
  const parsed = subjectExamOverviewSchema.safeParse(input);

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

    const detail = await getSubjectExamOverview(parsed.data.examId);
    return {
      success: true,
      data: detail,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load exam detail.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateSubjectExamAction(
  input: UpdateSubjectExamInput,
): Promise<UpdateSubjectExamResult> {
  const parsed = updateSubjectExamSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<UpdateSubjectExamInput>(parsed.error.flatten()),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to update exams.",
      };
    }

    await updateSubjectExam(parsed.data);
    return {
      success: true,
      examId: parsed.data.examId,
      message: "Exam updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to update exam.";
    return {
      success: false,
      message,
    };
  }
}

export async function deleteSubjectExamAction(
  input: DeleteSubjectExamInput,
): Promise<DeleteSubjectExamResult> {
  const parsed = deleteSubjectExamSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid exam ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "exams.manage")) {
      return {
        success: false,
        message: "You do not have permission to delete exams.",
      };
    }

    await deleteSubjectExam(parsed.data.examId);
    return {
      success: true,
      examId: parsed.data.examId,
      message: "Exam deleted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete exam.";
    return {
      success: false,
      message,
    };
  }
}
