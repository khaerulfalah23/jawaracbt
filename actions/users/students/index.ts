"use server";

import {
  createStudentSchema,
  deleteStudentSchema,
  studentDetailSchema,
  updateStudentSchema,
} from "@/schemas/users/students";
import { createStudent } from "@/lib/users/students/createStudent";
import { deleteStudent } from "@/lib/users/students/deleteStudent";
import { getStudentDetail } from "@/lib/users/students/getStudentDetail";
import { updateStudent } from "@/lib/users/students/updateStudent";
import type {
  CreateStudentInput,
  CreateStudentResult,
  DeleteStudentInput,
  DeleteStudentResult,
  GetStudentDetailInput,
  GetStudentDetailResult,
  UpdateStudentInput,
  UpdateStudentResult,
} from "@/types/users/students";

const toFieldErrors = (errors: {
  fieldErrors: Record<string, string[] | undefined>;
}) => {
  return Object.fromEntries(
    Object.entries(errors.fieldErrors).map(([key, value]) => [
      key,
      value?.[0] ?? "Invalid value",
    ]),
  ) as Partial<Record<keyof CreateStudentInput, string>>;
};

export async function createStudentAction(
  input: CreateStudentInput,
): Promise<CreateStudentResult> {
  const parsed = createStudentSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors(parsed.error.flatten()),
    };
  }

  const { confirmPassword: _confirmPassword, ...payload } = parsed.data;
  void _confirmPassword;

  try {
    const student = await createStudent(payload);
    return {
      success: true,
      studentId: student.id,
      message: "Student account created successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create student account.";
    return {
      success: false,
      message,
    };
  }
}

export async function getStudentDetailAction(
  input: GetStudentDetailInput,
): Promise<GetStudentDetailResult> {
  const parsed = studentDetailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid student ID.",
    };
  }

  try {
    const detail = await getStudentDetail(parsed.data.studentId);
    return {
      success: true,
      data: detail,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load student detail.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateStudentAction(
  input: UpdateStudentInput,
): Promise<UpdateStudentResult> {
  const parsed = updateStudentSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: Object.fromEntries(
        Object.entries(parsed.error.flatten().fieldErrors).map(
          ([key, value]) => [key, value?.[0] ?? "Invalid value"],
        ),
      ) as Partial<Record<keyof UpdateStudentInput, string>>,
    };
  }

  const { confirmPassword: _confirmPassword, ...payload } = parsed.data;
  void _confirmPassword;

  try {
    await updateStudent(payload);
    return {
      success: true,
      studentId: payload.studentId,
      message: "Student account updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update student account.";
    return {
      success: false,
      message,
    };
  }
}

export async function deleteStudentAction(
  input: DeleteStudentInput,
): Promise<DeleteStudentResult> {
  const parsed = deleteStudentSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    await deleteStudent(parsed.data.studentId);
    return {
      success: true,
      studentId: parsed.data.studentId,
      message: "Student account deleted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to delete student account.";
    return {
      success: false,
      message,
    };
  }
}
