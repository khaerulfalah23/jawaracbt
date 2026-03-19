import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { CreateExamQuestionInput } from "@/types/subjects/exams";

type CreateExamQuestionResponse = {
  id: string;
};

export async function createExamQuestion(
  payload: CreateExamQuestionInput,
): Promise<CreateExamQuestionResponse> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("exam_questions")
    .insert({
      subject_exam_id: payload.examId,
      name: payload.questionText,
      type: payload.questionType,
      points: payload.points,
      timer_seconds: payload.timerMinutes * 60,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    throw new Error(error?.message ?? "Failed to create question.");
  }

  if (payload.questionType === "multiple_choice") {
    const options = [
      { label: "A", text: payload.optionA ?? "" },
      { label: "B", text: payload.optionB ?? "" },
      { label: "C", text: payload.optionC ?? "" },
      { label: "D", text: payload.optionD ?? "" },
    ];

    const { error: optionsError } = await supabase
      .from("question_options")
      .insert(
        options.map((option) => ({
          exam_question_id: data.id,
          name: option.text,
          is_correct: payload.correctAnswer === option.label,
        })),
      );

    if (optionsError) {
      await supabase.from("exam_questions").delete().eq("id", data.id);
      throw new Error(optionsError.message);
    }
  }

  return { id: data.id };
}
