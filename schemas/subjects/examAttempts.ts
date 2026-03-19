import { z } from "zod";

export const getTakeExamSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
});

export const startExamAttemptSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
});

export const startQuestionTimerSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
  questionId: z.string().uuid("Invalid question ID"),
});

export const submitExamAnswerSchema = z
  .object({
    examId: z.string().uuid("Invalid exam ID"),
    questionId: z.string().uuid("Invalid question ID"),
    selectedOptionId: z.string().uuid().nullable().optional(),
    answerText: z.string().trim().max(4000).nullable().optional(),
  })
  .refine(
    (values) => Boolean(values.selectedOptionId || values.answerText),
    {
      path: ["selectedOptionId"],
      message: "Please choose an answer before submitting.",
    },
  );

export const completeExamAttemptSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
});
