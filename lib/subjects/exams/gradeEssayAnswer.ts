import "server-only";

import { createClient } from "@/lib/supabase/server";

type QuestionRow = {
  id: string;
  subject_exam_id: string | null;
  type: string | null;
  points: number | null;
};

export async function gradeEssayAnswer(params: {
  examId: string;
  questionId: string;
  studentId: string;
  pointsEarned: number;
}) {
  const supabase = await createClient();

  const { data: questionRow, error: questionError } = await supabase
    .from("exam_questions")
    .select("id, subject_exam_id, type, points")
    .eq("id", params.questionId)
    .maybeSingle();

  if (questionError || !questionRow) {
    throw new Error(questionError?.message ?? "Question not found.");
  }

  const question = questionRow as QuestionRow;
  if (question.subject_exam_id !== params.examId) {
    throw new Error("Question does not belong to this exam.");
  }

  const normalizedType = question.type?.toLowerCase() ?? "";
  if (!normalizedType.includes("essay")) {
    throw new Error("Only essay questions can be graded manually.");
  }

  const maxPoints = question.points ?? 0;
  if (params.pointsEarned > maxPoints) {
    throw new Error("Points exceed maximum allowed.");
  }

  const hasPassed = params.pointsEarned > 0;

  const { data: existingAnswer, error: existingError } = await supabase
    .from("question_answers")
    .select("id")
    .eq("exam_question_id", params.questionId)
    .eq("student_id", params.studentId)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message);
  }

  if (existingAnswer?.id) {
    const { error: updateError } = await supabase
      .from("question_answers")
      .update({
        points_earned: params.pointsEarned,
        has_passed: hasPassed,
        updated_at: new Date().toISOString(),
      })
      .eq("id", existingAnswer.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  } else {
    const { error: insertError } = await supabase
      .from("question_answers")
      .insert({
        exam_question_id: params.questionId,
        student_id: params.studentId,
        points_earned: params.pointsEarned,
        has_passed: hasPassed,
      });

    if (insertError) {
      throw new Error(insertError.message);
    }
  }
}
