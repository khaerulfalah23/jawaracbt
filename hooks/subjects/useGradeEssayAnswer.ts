"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { gradeEssayAnswerSchema } from "@/schemas/subjects/examAnswers";
import { gradeEssayAnswerAction } from "@/actions/subjects/examAnswers";
import type {
  GradeEssayAnswerInput,
  GradeEssayAnswerResult,
} from "@/types/subjects/exams";

export function useGradeEssayAnswer(
  examId?: string,
  studentId?: string | null,
) {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (payload: GradeEssayAnswerInput) => {
      const result = await gradeEssayAnswerAction(payload);
      if (!result.success) {
        throw new Error(result.message);
      }
      return result;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["exam-answers", examId, studentId ?? "self"],
      });
    },
  });

  const submit = async (
    questionId: string,
    pointsEarned: number,
  ): Promise<GradeEssayAnswerResult | null> => {
    if (!examId || !studentId) {
      return {
        success: false,
        message: "Missing exam or student information.",
      };
    }

    const parsed = gradeEssayAnswerSchema.safeParse({
      examId,
      questionId,
      studentId,
      pointsEarned,
    });

    if (!parsed.success) {
      return {
        success: false,
        message: "Invalid grading input.",
      };
    }

    try {
      return await mutation.mutateAsync(parsed.data);
    } catch {
      return null;
    }
  };

  return {
    submit,
    isSaving: mutation.isPending,
  };
}
