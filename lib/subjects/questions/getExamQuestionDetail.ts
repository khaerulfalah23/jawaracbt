import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { ExamQuestionDetail } from "@/types/subjects/exams";

type ExamQuestionRow = {
  id: string;
  subject_exam_id: string | null;
  name: string | null;
  type: string | null;
  points: number | null;
  timer_seconds: number | null;
};

type QuestionOptionRow = {
  name: string | null;
  is_correct: boolean | null;
};

const answerLabels = ["A", "B", "C", "D"] as const;

const parseQuestionType = (value: string | null): ExamQuestionDetail["questionType"] =>
  value === "essay" ? "essay" : "multiple_choice";

export async function getExamQuestionDetail(
  questionId: string,
): Promise<ExamQuestionDetail> {
  const supabase = await createClient();

  const { data: questionRow, error: questionError } = await supabase
    .from("exam_questions")
    .select("id, subject_exam_id, name, type, points, timer_seconds")
    .eq("id", questionId)
    .single();

  if (questionError || !questionRow) {
    throw new Error(questionError?.message ?? "Failed to load question.");
  }

  const question = questionRow as ExamQuestionRow;
  const examId = question.subject_exam_id;
  if (!examId) {
    throw new Error("Question is missing exam reference.");
  }

  const { data: optionRows, error: optionsError } = await supabase
    .from("question_options")
    .select("name, is_correct")
    .eq("exam_question_id", question.id)
    .order("created_at", { ascending: true });

  if (optionsError) {
    throw new Error(optionsError.message);
  }

  const options = (optionRows ?? []) as QuestionOptionRow[];
  const texts = ["", "", "", ""];
  for (let index = 0; index < 4; index += 1) {
    texts[index] = options[index]?.name ?? "";
  }

  const correctIndex = options.findIndex((row) => row.is_correct === true);
  const correctAnswer =
    correctIndex >= 0 ? answerLabels[correctIndex]! : null;

  return {
    id: question.id,
    examId,
    questionText: question.name ?? "",
    questionType: parseQuestionType(question.type),
    points: question.points ?? 0,
    timerMinutes: Math.max(1, Math.round((question.timer_seconds ?? 60) / 60)),
    optionA: texts[0],
    optionB: texts[1],
    optionC: texts[2],
    optionD: texts[3],
    correctAnswer,
  };
}
