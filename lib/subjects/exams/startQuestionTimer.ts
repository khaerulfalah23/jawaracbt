import "server-only";

import { createClient } from "@/lib/supabase/server";

type QuestionRow = {
  id: string;
  subject_exam_id: string | null;
  timer_seconds: number | null;
};

type AnswerRow = {
  started_at: string | null;
  deadline_at: string | null;
};

export async function startQuestionTimer(
  examId: string,
  questionId: string,
): Promise<{ startedAt: string | null; deadlineAt: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) {
    throw new Error(userError.message);
  }

  if (!user) {
    throw new Error("User not authenticated.");
  }

  const { data: questionRow, error: questionError } = await supabase
    .from("exam_questions")
    .select("id, subject_exam_id, timer_seconds")
    .eq("id", questionId)
    .maybeSingle();

  if (questionError || !questionRow) {
    throw new Error(questionError?.message ?? "Question not found.");
  }

  const question = questionRow as QuestionRow;
  if (question.subject_exam_id !== examId) {
    throw new Error("Question does not belong to this exam.");
  }

  const timerSeconds = question.timer_seconds ?? 0;
  if (timerSeconds <= 0) {
    return { startedAt: null, deadlineAt: null };
  }

  const { data: existingAnswer, error: existingError } = await supabase
    .from("question_answers")
    .select("started_at, deadline_at")
    .eq("exam_question_id", questionId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message);
  }

  const existing = existingAnswer as AnswerRow | null;
  if (existing?.started_at && existing?.deadline_at) {
    return {
      startedAt: existing.started_at,
      deadlineAt: existing.deadline_at,
    };
  }

  const startedAt = existing?.started_at
    ? new Date(existing.started_at)
    : new Date();
  const computedDeadline = new Date(
    startedAt.getTime() + timerSeconds * 1000,
  ).toISOString();
  const deadlineAt = existing?.deadline_at ?? computedDeadline;

  if (existingAnswer) {
    const { error: updateError } = await supabase
      .from("question_answers")
      .update({
        started_at: startedAt.toISOString(),
        deadline_at: deadlineAt,
      })
      .eq("exam_question_id", questionId)
      .eq("student_id", user.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  } else {
    const { error: insertError } = await supabase
      .from("question_answers")
      .insert({
        exam_question_id: questionId,
        student_id: user.id,
        started_at: startedAt.toISOString(),
        deadline_at: deadlineAt,
      });

    if (insertError) {
      throw new Error(insertError.message);
    }
  }

  return { startedAt: startedAt.toISOString(), deadlineAt };
}
