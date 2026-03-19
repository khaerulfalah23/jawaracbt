import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { SubmitExamAnswerInput } from "@/types/subjects/exams";

type QuestionRow = {
  id: string;
  subject_exam_id: string | null;
  type: string | null;
  points: number | null;
  timer_seconds: number | null;
};

type OptionRow = {
  id: string;
  is_correct: boolean | null;
};

type AnswerRow = {
  id: string;
  started_at: string | null;
  deadline_at: string | null;
};

const parseQuestionType = (value?: string | null) => {
  if (!value) return "essay";
  const normalized = value.toLowerCase();
  return normalized.includes("choice") ? "multiple_choice" : "essay";
};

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

export async function submitExamAnswer(
  input: SubmitExamAnswerInput,
): Promise<void> {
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
    .select("id, subject_exam_id, type, points, timer_seconds")
    .eq("id", input.questionId)
    .maybeSingle();

  if (questionError || !questionRow) {
    throw new Error(questionError?.message ?? "Question not found.");
  }

  const question = questionRow as QuestionRow;
  if (question.subject_exam_id !== input.examId) {
    throw new Error("Question does not belong to this exam.");
  }

  const { data: existingAnswerRow, error: existingAnswerError } =
    await supabase
      .from("question_answers")
      .select("id, started_at, deadline_at")
      .eq("exam_question_id", question.id)
      .eq("student_id", user.id)
      .maybeSingle();

  if (existingAnswerError) {
    throw new Error(existingAnswerError.message);
  }

  const existingAnswer = existingAnswerRow as AnswerRow | null;
  const questionType = parseQuestionType(question.type);
  let hasPassed: boolean | null = null;
  let pointsEarned: number | null = null;

  if (questionType === "multiple_choice") {
    const { data: options, error: optionsError } = await supabase
      .from("question_options")
      .select("id, is_correct")
      .eq("exam_question_id", question.id);

    if (optionsError) {
      throw new Error(optionsError.message);
    }

    const optionRows = (options ?? []) as OptionRow[];
    const correctOption = optionRows.find((row) => row.is_correct);
    const isCorrect = Boolean(
      correctOption && input.selectedOptionId === correctOption.id,
    );
    hasPassed = isCorrect;
    pointsEarned = isCorrect ? question.points ?? 0 : 0;
  }

  if (existingAnswer?.id) {
    const updatePayload: Record<string, unknown> = {
      selected_option_id: input.selectedOptionId ?? null,
      answer_text: input.answerText ?? null,
      has_passed: hasPassed,
      points_earned: pointsEarned,
    };
    if (!existingAnswer.started_at && (question.timer_seconds ?? 0) > 0) {
      const startedAt = new Date();
      updatePayload.started_at = startedAt.toISOString();
      updatePayload.deadline_at = new Date(
        startedAt.getTime() + (question.timer_seconds ?? 0) * 1000,
      ).toISOString();
    }

    const { error: updateError } = await supabase
      .from("question_answers")
      .update(updatePayload)
      .eq("id", existingAnswer.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  } else {
    const timerSeconds = question.timer_seconds ?? 0;
    const startedAt = timerSeconds > 0 ? new Date() : null;
    const deadlineAt =
      timerSeconds > 0 && startedAt
        ? new Date(startedAt.getTime() + timerSeconds * 1000).toISOString()
        : null;

    const { error: insertError } = await supabase
      .from("question_answers")
      .insert({
        exam_question_id: question.id,
        student_id: user.id,
        selected_option_id: input.selectedOptionId ?? null,
        answer_text: input.answerText ?? null,
        has_passed: hasPassed,
        points_earned: pointsEarned,
        started_at: startedAt?.toISOString() ?? null,
        deadline_at: deadlineAt,
      });

    if (insertError) {
      throw new Error(insertError.message);
    }
  }

  const answeredCount = await countAnsweredQuestions(
    supabase,
    input.examId,
    user.id,
  );

  const { data: attemptRow, error: attemptError } = await supabase
    .from("exam_attempts")
    .select("id, total_questions")
    .eq("subject_exam_id", input.examId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (attemptError) {
    throw new Error(attemptError.message);
  }

  if (attemptRow?.id) {
    const { error: updateError } = await supabase
      .from("exam_attempts")
      .update({
        answered_questions: answeredCount,
      })
      .eq("id", attemptRow.id);

    if (updateError) {
      throw new Error(updateError.message);
    }
  } else {
    const { count: totalQuestions, error: countError } = await supabase
      .from("exam_questions")
      .select("id", { count: "exact", head: true })
      .eq("subject_exam_id", input.examId);

    if (countError) {
      throw new Error(countError.message);
    }

    const { error: insertAttemptError } = await supabase
      .from("exam_attempts")
      .insert({
        student_id: user.id,
        subject_exam_id: input.examId,
        total_questions: totalQuestions ?? 0,
        answered_questions: answeredCount,
      });

    if (insertAttemptError) {
      throw new Error(insertAttemptError.message);
    }
  }
}
