import { z } from "zod";

const questionBaseSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
  questionText: z
    .string()
    .min(5, "Question text must be at least 5 characters")
    .max(2000, "Question text must be 2000 characters or less"),
  questionType: z.enum(["multiple_choice", "essay"]),
  points: z
    .number()
    .int("Points must be a whole number")
    .min(1, "Points must be at least 1")
    .max(100, "Points must be 100 or less"),
  timerMinutes: z
    .number()
    .int("Timer must be a whole number")
    .min(1, "Timer must be at least 1 minute")
    .max(120, "Timer must be 120 minutes or less"),
  optionA: z.string().optional(),
  optionB: z.string().optional(),
  optionC: z.string().optional(),
  optionD: z.string().optional(),
  correctAnswer: z.enum(["A", "B", "C", "D"]).nullable().optional(),
});

const withMultipleChoiceRequirement = <T extends z.ZodTypeAny>(schema: T) =>
  schema.refine(
    (values: {
      questionType: string;
      optionA?: string;
      optionB?: string;
      optionC?: string;
      optionD?: string;
      correctAnswer?: string | null;
    }) => {
      if (values.questionType !== "multiple_choice") return true;
      return Boolean(
        values.optionA &&
          values.optionB &&
          values.optionC &&
          values.optionD &&
          values.correctAnswer,
      );
    },
    {
      path: ["correctAnswer"],
      message: "Multiple choice questions require all options and one answer.",
    },
  );

export const createExamQuestionSchema = withMultipleChoiceRequirement(
  questionBaseSchema,
);

export const updateExamQuestionSchema = withMultipleChoiceRequirement(
  questionBaseSchema.extend({
    questionId: z.string().uuid("Invalid question ID"),
  }),
);

export const examQuestionDetailSchema = z.object({
  questionId: z.string().uuid("Invalid question ID"),
});

export const deleteExamQuestionSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
  questionId: z.string().uuid("Invalid question ID"),
});
