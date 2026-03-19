import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

export const createTopicSchema = z.object({
  name: z
    .string()
    .min(2, "Topic name must be at least 2 characters")
    .max(150, "Topic name must be 150 characters or less"),
  about: z.preprocess(
    emptyToUndefined,
    z.string().max(2000, "About must be 2000 characters or less").optional(),
  ),
  photoPath: z.string().min(1).optional(),
});

export const topicDetailSchema = z.object({
  topicId: z.string().uuid("Invalid topic ID"),
});

export const topicStatisticsSchema = z.object({
  relatedSubjects: z.number(),
  activeExams: z.number(),
  totalQuestions: z.number(),
  studentsEnrolled: z.number(),
});

export const updateTopicSchema = z.object({
  topicId: z.string().uuid("Invalid topic ID"),
  name: z
    .string()
    .min(2, "Topic name must be at least 2 characters")
    .max(150, "Topic name must be 150 characters or less"),
  about: z.preprocess(
    emptyToUndefined,
    z.string().max(2000, "About must be 2000 characters or less").optional(),
  ),
  photoPath: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.string().min(1).nullable().optional(),
  ),
});

export const deleteTopicSchema = z.object({
  topicId: z.string().uuid("Invalid topic ID"),
});
