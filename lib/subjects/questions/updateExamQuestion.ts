import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { UpdateExamQuestionInput } from "@/types/subjects/exams";

export async function updateExamQuestion(payload: UpdateExamQuestionInput) {
  const supabase = await createClient();

  const { error: updateError } = await supabase
    .from("exam_questions")
    .update({
      name: payload.questionText,
      type: payload.questionType,
      points: payload.points,
      timer_seconds: payload.timerMinutes * 60,
    })
    .eq("id", payload.questionId)
    .eq("subject_exam_id", payload.examId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  const { error: deleteOptionsError } = await supabase
    .from("question_options")
    .delete()
    .eq("exam_question_id", payload.questionId);

  if (deleteOptionsError) {
    throw new Error(deleteOptionsError.message);
  }

  if (payload.questionType !== "multiple_choice") {
    return;
  }

  const options = [
    { label: "A", text: payload.optionA ?? "" },
    { label: "B", text: payload.optionB ?? "" },
    { label: "C", text: payload.optionC ?? "" },
    { label: "D", text: payload.optionD ?? "" },
  ];

  const { error: optionsError } = await supabase.from("question_options").insert(
    options.map((option) => ({
      exam_question_id: payload.questionId,
      name: option.text,
      is_correct: payload.correctAnswer === option.label,
    })),
  );

  if (optionsError) {
    throw new Error(optionsError.message);
  }
}

