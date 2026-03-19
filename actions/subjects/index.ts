"use server";

import {
  createSubjectSchema,
  deleteSubjectSchema,
  subjectDetailSchema,
  subjectStatisticsSchema,
  updateSubjectSchema,
} from "@/schemas/subjects";
import { createSubject } from "@/lib/subjects/core/createSubject";
import { deleteSubject } from "@/lib/subjects/core/deleteSubject";
import { getSubjectDetail } from "@/lib/subjects/core/getSubjectDetail";
import { getSubjectStatistics } from "@/lib/subjects/core/getSubjectStatistics";
import { updateSubject } from "@/lib/subjects/core/updateSubject";
import { getPermissionsFromHeaders } from "@/lib/auth/permissions/getPermissionsFromHeaders";
import { hasPermission } from "@/lib/auth/permissions/permissions";
import type {
  CreateSubjectInput,
  CreateSubjectResult,
  DeleteSubjectInput,
  DeleteSubjectResult,
  GetSubjectDetailInput,
  GetSubjectDetailResult,
  GetSubjectStatisticsInput,
  GetSubjectStatisticsResult,
  UpdateSubjectInput,
  UpdateSubjectResult,
} from "@/types/subjects";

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

export async function createSubjectAction(
  input: CreateSubjectInput,
): Promise<CreateSubjectResult> {
  const parsed = createSubjectSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<CreateSubjectInput>(parsed.error.flatten()),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "subjects.create")) {
      return {
        success: false,
        message: "You do not have permission to create subjects.",
      };
    }
    const subject = await createSubject(parsed.data);
    return {
      success: true,
      subjectId: subject.id,
      message: "Subject created successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create subject.";
    return {
      success: false,
      message,
    };
  }
}

export async function getSubjectDetailAction(
  input: GetSubjectDetailInput,
): Promise<GetSubjectDetailResult> {
  const parsed = subjectDetailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid subject ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "subjects.view")) {
      return {
        success: false,
        message: "You do not have permission to view subjects.",
      };
    }
    const detail = await getSubjectDetail(parsed.data.subjectId);
    return {
      success: true,
      data: detail,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load subject detail.";
    return {
      success: false,
      message,
    };
  }
}

export async function getSubjectStatisticsAction(
  input: GetSubjectStatisticsInput,
): Promise<GetSubjectStatisticsResult> {
  const parsed = subjectDetailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid subject ID.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "subjects.view")) {
      return {
        success: false,
        message: "You do not have permission to view subjects.",
      };
    }

    const stats = await getSubjectStatistics(parsed.data.subjectId);
    const validated = subjectStatisticsSchema.safeParse(stats);

    if (!validated.success) {
      return {
        success: false,
        message: "Failed to validate subject statistics.",
      };
    }

    return {
      success: true,
      data: validated.data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load subject statistics.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateSubjectAction(
  input: UpdateSubjectInput,
): Promise<UpdateSubjectResult> {
  const parsed = updateSubjectSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<UpdateSubjectInput>(parsed.error.flatten()),
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "subjects.edit")) {
      return {
        success: false,
        message: "You do not have permission to update subjects.",
      };
    }
    await updateSubject(parsed.data);
    return {
      success: true,
      subjectId: parsed.data.subjectId,
      message: "Subject updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update subject.";
    return {
      success: false,
      message,
    };
  }
}

export async function deleteSubjectAction(
  input: DeleteSubjectInput,
): Promise<DeleteSubjectResult> {
  const parsed = deleteSubjectSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    const permissions = await getPermissionsFromHeaders();
    if (!hasPermission(permissions, "subjects.delete")) {
      return {
        success: false,
        message: "You do not have permission to delete subjects.",
      };
    }
    await deleteSubject(parsed.data.subjectId);
    return {
      success: true,
      subjectId: parsed.data.subjectId,
      message: "Subject deleted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete subject.";
    return {
      success: false,
      message,
    };
  }
}
