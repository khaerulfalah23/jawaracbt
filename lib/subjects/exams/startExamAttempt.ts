import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function startExamAttempt(
  examId: string,
): Promise<{ attemptId: string }> {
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

  const { data: existingAttempt, error: attemptError } = await supabase
    .from("exam_attempts")
    .select("id")
    .eq("subject_exam_id", examId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (attemptError) {
    throw new Error(attemptError.message);
  }

  if (existingAttempt?.id) {
    return { attemptId: existingAttempt.id };
  }

  const { data: examRow, error: examError } = await supabase
    .from("subject_exams")
    .select("ended_at")
    .eq("id", examId)
    .maybeSingle();

  if (examError) {
    throw new Error(examError.message);
  }

  const { data: questionRows, error: questionsError } = await supabase
    .from("exam_questions")
    .select("timer_seconds")
    .eq("subject_exam_id", examId);

  if (questionsError) {
    throw new Error(questionsError.message);
  }

  const totalQuestions = questionRows?.length ?? 0;
  const totalTimerSeconds =
    questionRows?.reduce(
      (sum, row) => sum + (row.timer_seconds ?? 0),
      0,
    ) ?? 0;

  const startedAt = new Date();
  let deadlineAt: string | null = null;

  if (totalTimerSeconds > 0) {
    deadlineAt = new Date(
      startedAt.getTime() + totalTimerSeconds * 1000,
    ).toISOString();
  }

  if (examRow?.ended_at) {
    const examEnd = new Date(examRow.ended_at);
    if (!Number.isNaN(examEnd.getTime())) {
      if (!deadlineAt || examEnd.getTime() < new Date(deadlineAt).getTime()) {
        deadlineAt = examEnd.toISOString();
      }
    }
  }

  const { data: insertRows, error: insertError } = await supabase
    .from("exam_attempts")
    .insert({
      student_id: user.id,
      subject_exam_id: examId,
      total_questions: totalQuestions,
      answered_questions: 0,
      attempt_started_at: startedAt.toISOString(),
      deadline_at: deadlineAt,
    })
    .select("id")
    .single();

  if (insertError || !insertRows) {
    throw new Error(insertError?.message ?? "Failed to start exam attempt.");
  }

  return { attemptId: insertRows.id };
}
