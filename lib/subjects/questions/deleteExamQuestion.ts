import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { DeleteExamQuestionInput } from "@/types/subjects/exams";

export async function deleteExamQuestion(payload: DeleteExamQuestionInput) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("exam_questions")
    .delete()
    .eq("id", payload.questionId)
    .eq("subject_exam_id", payload.examId)
    .select("id");

  if (error) {
    throw new Error(error.message);
  }

  if (!data || data.length === 0) {
    throw new Error("Question not found.");
  }

  return { id: payload.questionId };
}

