import "server-only";

import { createClient } from "@/lib/supabase/server";

const countAnsweredQuestions = async (
  supabase: Awaited<ReturnType<typeof createClient>>,
  examId: string,
  studentId: string,
) => {
  const { data: questionIds, error: questionError } = await supabase
    .from("exam_questions")
    .select("id")
    .eq("subject_exam_id", examId);

  if (questionError) {
    throw new Error(questionError.message);
  }

  const ids = (questionIds ?? []).map((row) => row.id);
  if (ids.length === 0) return 0;

  const { count, error: countError } = await supabase
    .from("question_answers")
    .select("id", { count: "exact", head: true })
    .eq("student_id", studentId)
    .in("exam_question_id", ids)
    .or("selected_option_id.not.is.null,answer_text.not.is.null");

  if (countError) {
    throw new Error(countError.message);
  }

  return count ?? 0;
};

export async function completeExamAttempt(examId: string): Promise<void> {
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

  const answeredCount = await countAnsweredQuestions(
    supabase,
    examId,
    user.id,
  );

  const { data: attemptRow, error: attemptError } = await supabase
    .from("exam_attempts")
    .select("id")
    .eq("subject_exam_id", examId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (attemptError) {
    throw new Error(attemptError.message);
  }

  if (!attemptRow?.id) {
    const { count: totalQuestions, error: countError } = await supabase
      .from("exam_questions")
      .select("id", { count: "exact", head: true })
      .eq("subject_exam_id", examId);

    if (countError) {
      throw new Error(countError.message);
    }

    const { error: insertError } = await supabase
      .from("exam_attempts")
      .insert({
        student_id: user.id,
        subject_exam_id: examId,
        total_questions: totalQuestions ?? 0,
        answered_questions: answeredCount,
        is_completed: true,
        completed_at: new Date().toISOString(),
      });

    if (insertError) {
      throw new Error(insertError.message);
    }

    return;
  }

  const { error: updateError } = await supabase
    .from("exam_attempts")
    .update({
      answered_questions: answeredCount,
      is_completed: true,
      completed_at: new Date().toISOString(),
    })
    .eq("id", attemptRow.id);

  if (updateError) {
    throw new Error(updateError.message);
  }
}
