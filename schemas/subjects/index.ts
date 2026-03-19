import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

export const createSubjectSchema = z.object({
  name: z
    .string()
    .min(2, "Subject name must be at least 2 characters")
    .max(150, "Subject name must be 150 characters or less"),
  tagline: z.preprocess(
    emptyToUndefined,
    z.string().max(200, "Tagline must be 200 characters or less").optional(),
  ),
  topicId: z.string().uuid("Please select a topic"),
  teacherId: z.string().uuid("Please select a teacher"),
  about: z.preprocess(
    emptyToUndefined,
    z.string().max(2000, "About must be 2000 characters or less").optional(),
  ),
  photoPath: z.string().min(1).optional(),
  contentPaths: z
    .array(z.string().min(1))
    .max(5, "You can upload up to 5 files.")
    .optional(),
});

export const subjectDetailSchema = z.object({
  subjectId: z.string().uuid("Invalid subject ID"),
});

export const subjectStatisticsSchema = z.object({
  totalExams: z.number(),
  activeExams: z.number(),
  totalQuestions: z.number(),
  enrolledStudents: z.number(),
  averageScore: z.number(),
});

export const updateSubjectSchema = z.object({
  subjectId: z.string().uuid("Invalid subject ID"),
  name: z
    .string()
    .min(2, "Subject name must be at least 2 characters")
    .max(150, "Subject name must be 150 characters or less"),
  tagline: z.preprocess(
    emptyToUndefined,
    z.string().max(200, "Tagline must be 200 characters or less").optional(),
  ),
  topicId: z.string().uuid("Please select a topic"),
  teacherId: z.string().uuid("Please select a teacher"),
  about: z.preprocess(
    emptyToUndefined,
    z.string().max(2000, "About must be 2000 characters or less").optional(),
  ),
  photoPath: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).nullable().optional(),
  ),
  contentPaths: z
    .array(z.string().min(1))
    .max(5, "You can upload up to 5 files.")
    .optional(),
});

export const deleteSubjectSchema = z.object({
  subjectId: z.string().uuid("Invalid subject ID"),
});
