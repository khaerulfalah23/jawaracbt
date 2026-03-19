import { z } from "zod";

export const getExamAnswersSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
  studentId: z.string().uuid("Invalid student ID").optional(),
});

export const gradeEssayAnswerSchema = z.object({
  examId: z.string().uuid("Invalid exam ID"),
  questionId: z.string().uuid("Invalid question ID"),
  studentId: z.string().uuid("Invalid student ID"),
  pointsEarned: z
    .number()
    .min(0, "Points must be at least 0")
    .max(500, "Points too large"),
});
