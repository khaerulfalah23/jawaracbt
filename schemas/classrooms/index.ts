import { z } from "zod";

export const createClassroomSchema = z.object({
  name: z
    .string()
    .min(2, "Classroom name must be at least 2 characters")
    .max(150, "Classroom name must be 150 characters or less"),
  grade: z
    .number()
    .int("Grade must be a whole number")
    .min(1, "Grade must be between 1 and 12")
    .max(12, "Grade must be between 1 and 12"),
  photoPath: z.string().min(1).optional(),
});

export const updateClassroomSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
  name: z
    .string()
    .min(2, "Classroom name must be at least 2 characters")
    .max(150, "Classroom name must be 150 characters or less"),
  grade: z
    .number()
    .int("Grade must be a whole number")
    .min(1, "Grade must be between 1 and 12")
    .max(12, "Grade must be between 1 and 12"),
  photoPath: z.string().min(1).nullable().optional(),
});

export const deleteClassroomSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
});

export const classroomDetailSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
});

export const classroomSubjectAssignmentsSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
});

export const classroomStudentAssignmentsSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
});

export const assignSubjectsToClassroomSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
  subjectIds: z
    .array(z.string().uuid("Invalid subject ID"))
    .min(1, "Select at least one subject"),
});

export const assignStudentsToClassroomSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
  studentIds: z
    .array(z.string().uuid("Invalid student ID"))
    .min(1, "Select at least one student"),
});

export const unassignSubjectFromClassroomSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
  subjectId: z.string().uuid("Invalid subject ID"),
});

export const unassignStudentFromClassroomSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
  studentId: z.string().uuid("Invalid student ID"),
});

export const updateClassroomStudentSchema = z.object({
  classroomId: z.string().uuid("Invalid classroom ID"),
  studentId: z.string().uuid("Invalid student ID"),
  status: z.enum(["passed", "in-progress"]),
  reportPath: z.string().min(1).nullable().optional(),
});
