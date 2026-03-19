"use server";

import {
  assignSubjectsToClassroomSchema,
  classroomDetailSchema,
  classroomStudentAssignmentsSchema,
  classroomSubjectAssignmentsSchema,
  createClassroomSchema,
  assignStudentsToClassroomSchema,
  unassignSubjectFromClassroomSchema,
  unassignStudentFromClassroomSchema,
  deleteClassroomSchema,
  updateClassroomStudentSchema,
  updateClassroomSchema,
} from "@/schemas/classrooms";
import { assignStudentsToClassroom } from "@/lib/classrooms/assignments/assignStudentsToClassroom";
import { assignSubjectsToClassroom } from "@/lib/classrooms/assignments/assignSubjectsToClassroom";
import { getClassroomDetail } from "@/lib/classrooms/core/getClassroomDetail";
import { getClassroomStudentAssignments } from "@/lib/classrooms/assignments/getClassroomStudentAssignments";
import { getClassroomSubjectAssignments } from "@/lib/classrooms/assignments/getClassroomSubjectAssignments";
import { createClassroom } from "@/lib/classrooms/core/createClassroom";
import { deleteClassroom } from "@/lib/classrooms/core/deleteClassroom";
import { unassignSubjectFromClassroom } from "@/lib/classrooms/assignments/unassignSubjectFromClassroom";
import { unassignStudentFromClassroom } from "@/lib/classrooms/assignments/unassignStudentFromClassroom";
import { updateClassroom } from "@/lib/classrooms/core/updateClassroom";
import { updateClassroomStudent } from "@/lib/classrooms/assignments/updateClassroomStudent";
import type {
  AssignStudentsToClassroomInput,
  AssignStudentsToClassroomResult,
  AssignSubjectsToClassroomInput,
  AssignSubjectsToClassroomResult,
  CreateClassroomInput,
  CreateClassroomResult,
  DeleteClassroomInput,
  DeleteClassroomResult,
  GetClassroomDetailInput,
  GetClassroomDetailResult,
  GetClassroomStudentAssignmentsInput,
  GetClassroomStudentAssignmentsResult,
  GetClassroomSubjectAssignmentsInput,
  GetClassroomSubjectAssignmentsResult,
  UnassignStudentFromClassroomInput,
  UnassignStudentFromClassroomResult,
  UnassignSubjectFromClassroomInput,
  UnassignSubjectFromClassroomResult,
  UpdateClassroomStudentInput,
  UpdateClassroomStudentResult,
  UpdateClassroomInput,
  UpdateClassroomResult,
} from "@/types/classrooms";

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

export async function createClassroomAction(
  input: CreateClassroomInput,
): Promise<CreateClassroomResult> {
  const parsed = createClassroomSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<CreateClassroomInput>(parsed.error.flatten()),
    };
  }

  try {
    const classroom = await createClassroom(parsed.data);
    return {
      success: true,
      classroomId: classroom.id,
      message: "Classroom created successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create classroom.";
    return {
      success: false,
      message,
    };
  }
}

export async function deleteClassroomAction(
  input: DeleteClassroomInput,
): Promise<DeleteClassroomResult> {
  const parsed = deleteClassroomSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    await deleteClassroom(parsed.data.classroomId);
    return {
      success: true,
      classroomId: parsed.data.classroomId,
      message: "Classroom deleted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete classroom.";
    return {
      success: false,
      message,
    };
  }
}

export async function getClassroomSubjectAssignmentsAction(
  input: GetClassroomSubjectAssignmentsInput,
): Promise<GetClassroomSubjectAssignmentsResult> {
  const parsed = classroomSubjectAssignmentsSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid classroom ID.",
    };
  }

  try {
    const data = await getClassroomSubjectAssignments(parsed.data.classroomId);
    return {
      success: true,
      data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load classroom subjects.";
    return {
      success: false,
      message,
    };
  }
}

export async function getClassroomStudentAssignmentsAction(
  input: GetClassroomStudentAssignmentsInput,
): Promise<GetClassroomStudentAssignmentsResult> {
  const parsed = classroomStudentAssignmentsSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid classroom ID.",
    };
  }

  try {
    const data = await getClassroomStudentAssignments(parsed.data.classroomId);
    return {
      success: true,
      data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load classroom students.";
    return {
      success: false,
      message,
    };
  }
}

export async function assignSubjectsToClassroomAction(
  input: AssignSubjectsToClassroomInput,
): Promise<AssignSubjectsToClassroomResult> {
  const parsed = assignSubjectsToClassroomSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your selections.",
    };
  }

  try {
    const result = await assignSubjectsToClassroom(
      parsed.data.classroomId,
      parsed.data.subjectIds,
    );
    return {
      success: true,
      classroomId: parsed.data.classroomId,
      assignedCount: result.count,
      message: "Subjects assigned successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to assign subjects.";
    return {
      success: false,
      message,
    };
  }
}

export async function assignStudentsToClassroomAction(
  input: AssignStudentsToClassroomInput,
): Promise<AssignStudentsToClassroomResult> {
  const parsed = assignStudentsToClassroomSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your selections.",
    };
  }

  try {
    const result = await assignStudentsToClassroom(
      parsed.data.classroomId,
      parsed.data.studentIds,
    );
    return {
      success: true,
      classroomId: parsed.data.classroomId,
      assignedCount: result.count,
      message: "Students assigned successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to assign students.";
    return {
      success: false,
      message,
    };
  }
}

export async function unassignSubjectFromClassroomAction(
  input: UnassignSubjectFromClassroomInput,
): Promise<UnassignSubjectFromClassroomResult> {
  const parsed = unassignSubjectFromClassroomSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    await unassignSubjectFromClassroom(
      parsed.data.classroomId,
      parsed.data.subjectId,
    );
    return {
      success: true,
      classroomId: parsed.data.classroomId,
      subjectId: parsed.data.subjectId,
      message: "Subject unassigned successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to unassign subject.";
    return {
      success: false,
      message,
    };
  }
}

export async function unassignStudentFromClassroomAction(
  input: UnassignStudentFromClassroomInput,
): Promise<UnassignStudentFromClassroomResult> {
  const parsed = unassignStudentFromClassroomSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    await unassignStudentFromClassroom(
      parsed.data.classroomId,
      parsed.data.studentId,
    );
    return {
      success: true,
      classroomId: parsed.data.classroomId,
      studentId: parsed.data.studentId,
      message: "Student unassigned successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to unassign student.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateClassroomStudentAction(
  input: UpdateClassroomStudentInput,
): Promise<UpdateClassroomStudentResult> {
  const parsed = updateClassroomStudentSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    await updateClassroomStudent(parsed.data);
    return {
      success: true,
      classroomId: parsed.data.classroomId,
      studentId: parsed.data.studentId,
      message: "Student updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update student.";
    return {
      success: false,
      message,
    };
  }
}

export async function getClassroomDetailAction(
  input: GetClassroomDetailInput,
): Promise<GetClassroomDetailResult> {
  const parsed = classroomDetailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid classroom ID.",
    };
  }

  try {
    const detail = await getClassroomDetail(parsed.data.classroomId);
    return {
      success: true,
      data: detail,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load classroom detail.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateClassroomAction(
  input: UpdateClassroomInput,
): Promise<UpdateClassroomResult> {
  const parsed = updateClassroomSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<UpdateClassroomInput>(
        parsed.error.flatten(),
      ),
    };
  }

  try {
    await updateClassroom(parsed.data);
    return {
      success: true,
      classroomId: parsed.data.classroomId,
      message: "Classroom updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update classroom.";
    return {
      success: false,
      message,
    };
  }
}
