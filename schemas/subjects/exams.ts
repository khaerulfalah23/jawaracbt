import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

const examBaseSchema = z.object({
  subjectId: z.string().uuid("Invalid subject ID"),
  name: z
    .string()
    .min(2, "Exam name must be at least 2 characters")
    .max(150, "Exam name must be 150 characters or less"),
  about: z.preprocess(
    emptyToUndefined,
    z.string().max(2000, "About must be 2000 characters or less").optional(),
  ),
  startedAt: z.preprocess(emptyToUndefined, z.string().optional().nullable()),
  endedAt: z.preprocess(emptyToUndefined, z.string().optional().nullable()),
});

const withDateRange = <T extends z.ZodTypeAny>(schema: T) =>
  schema.refine(
    (values: { startedAt?: string | null; endedAt?: string | null }) => {
      if (!values.startedAt || !values.endedAt) return true;
      return new Date(values.startedAt) <= new Date(values.endedAt);
    },
    {
      path: ["endedAt"],
      message: "End date must be after start date.",
    },
  );

export const createSubjectExamSchema = withDateRange(examBaseSchema);

export const subjectExamsSchema = z.object({
  subjectId: z.string().uuid("Invalid subject ID"),
  teacherId: z.string().uuid("Invalid teacher ID").optional().nullable(),
});

export const subjectExamDetailSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
});

export const subjectExamOverviewSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
});

export const updateSubjectExamSchema = withDateRange(
  examBaseSchema.extend({
    examId: z.string().uuid("Invalid exam ID"),
  }),
);

export const deleteSubjectExamSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
});
