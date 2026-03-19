"use server";

import {
  createTeacherSchema,
  deleteTeacherSchema,
  updateTeacherSchema,
} from "@/schemas/users/teachers";
import { createTeacher } from "@/lib/users/teachers/createTeacher";
import { deleteTeacher } from "@/lib/users/teachers/deleteTeacher";
import { updateTeacher } from "@/lib/users/teachers/updateTeacher";
import type {
  CreateTeacherInput,
  CreateTeacherResult,
  DeleteTeacherInput,
  DeleteTeacherResult,
  UpdateTeacherInput,
  UpdateTeacherResult,
} from "@/types/users/teachers";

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

export async function createTeacherAction(
  input: CreateTeacherInput,
): Promise<CreateTeacherResult> {
  const parsed = createTeacherSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<CreateTeacherInput>(parsed.error.flatten()),
    };
  }

  const { confirmPassword: _confirmPassword, ...payload } = parsed.data;
  void _confirmPassword;

  try {
    const teacher = await createTeacher(payload);
    return {
      success: true,
      teacherId: teacher.id,
      message: "Teacher account created successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create teacher account.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateTeacherAction(
  input: UpdateTeacherInput,
): Promise<UpdateTeacherResult> {
  const parsed = updateTeacherSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<UpdateTeacherInput>(parsed.error.flatten()),
    };
  }

  const { confirmPassword: _confirmPassword, ...payload } = parsed.data;
  void _confirmPassword;

  try {
    await updateTeacher(payload);
    return {
      success: true,
      teacherId: payload.teacherId,
      message: "Teacher account updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update teacher account.";
    return {
      success: false,
      message,
    };
  }
}

export async function deleteTeacherAction(
  input: DeleteTeacherInput,
): Promise<DeleteTeacherResult> {
  const parsed = deleteTeacherSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    await deleteTeacher(parsed.data.teacherId);
    return {
      success: true,
      teacherId: parsed.data.teacherId,
      message: "Teacher account deleted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete teacher account.";
    return {
      success: false,
      message,
    };
  }
}
