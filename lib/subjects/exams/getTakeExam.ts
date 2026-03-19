import "server-only";

import { createClient } from "@/lib/supabase/server";
import type {
  SubjectExamStatus,
  TakeExamAnswer,
  TakeExamData,
  TakeExamQuestion,
} from "@/types/subjects/exams";

type ExamRow = {
  id: string;
  subject_id: string | null;
  name: string | null;
  about: string | null;
  started_at: string | null;
  ended_at: string | null;
  subject:
    | {
        name: string | null;
      }
    | {
        name: string | null;
      }[]
    | null;
};

type QuestionRow = {
  id: string;
  name: string | null;
  type: string | null;
  points: number | null;
  timer_seconds: number | null;
  question_options:
    | {
        id: string;
        name: string | null;
        created_at: string | null;
      }[]
    | null;
};

type AnswerRow = {
  exam_question_id: string;
  selected_option_id: string | null;
  answer_text: string | null;
  started_at: string | null;
  deadline_at: string | null;
};

type AttemptRow = {
  id: string;
  answered_questions: number | null;
  total_questions: number | null;
  is_completed: boolean | null;
  completed_at: string | null;
  attempt_started_at: string | null;
  deadline_at: string | null;
  created_at: string | null;
};

const answerLabels = ["A", "B", "C", "D"] as const;

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

const toDurationLabel = (startedAt?: string | null, endedAt?: string | null) => {
  if (!startedAt || !endedAt) return "-";
  const start = new Date(startedAt);
  const end = new Date(endedAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "-";
  if (end < start) return "-";

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffMinutes = Math.round(diffTime / (1000 * 60));
  if (diffMinutes < 60) return `${diffMinutes} min`;
  const hours = Math.floor(diffMinutes / 60);
  const minutes = diffMinutes % 60;
  return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
};

const getExamStatus = (
  startedAt?: string | null,
  endedAt?: string | null,
): SubjectExamStatus => {
  const now = new Date();
  const start = startedAt ? new Date(startedAt) : null;
  const end = endedAt ? new Date(endedAt) : null;

  if (end && end < now) return "completed";
  if (start && start > now) return "closed";
  return "active";
};

const parseQuestionType = (
  value?: string | null,
): TakeExamQuestion["type"] => {
  if (!value) return "essay";
  const normalized = value.toLowerCase();
  return normalized.includes("choice") ? "multiple_choice" : "essay";
};

export async function getTakeExam(examId: string): Promise<TakeExamData> {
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

  const { data: examRow, error: examError } = await supabase
    .from("subject_exams")
    .select(
      `
        id,
        subject_id,
        name,
        about,
        started_at,
        ended_at,
        subject:subjects (name)
      `,
    )
    .eq("id", examId)
    .maybeSingle();

  if (examError) {
    throw new Error(examError.message);
  }

  if (!examRow) {
    throw new Error("Exam not found.");
  }

  const exam = examRow as ExamRow;
  const subjectId = exam.subject_id;
  if (!subjectId) {
    throw new Error("Exam not found.");
  }
  const subject = resolveRelation(exam.subject);

  const { data: questionRows, error: questionsError } = await supabase
    .from("exam_questions")
    .select(
      `
        id,
        name,
        type,
        points,
        timer_seconds,
        question_options (id, name, created_at)
      `,
    )
    .eq("subject_exam_id", examId)
    .order("created_at", { ascending: true });

  if (questionsError) {
    throw new Error(questionsError.message);
  }

  const questions = (questionRows ?? []) as QuestionRow[];
  const questionIds = questions.map((question) => question.id);

  const { data: answerRows, error: answersError } =
    questionIds.length > 0
      ? await supabase
          .from("question_answers")
          .select(
            "exam_question_id, selected_option_id, answer_text, started_at, deadline_at",
          )
          .eq("student_id", user.id)
          .in("exam_question_id", questionIds)
      : { data: [], error: null };

  if (answersError) {
    throw new Error(answersError.message);
  }

  const answers = (answerRows ?? []) as AnswerRow[];
  const answerMap = new Map<string, TakeExamAnswer>();
  for (const answer of answers) {
    answerMap.set(answer.exam_question_id, {
      questionId: answer.exam_question_id,
      selectedOptionId: answer.selected_option_id,
      answerText: answer.answer_text,
      startedAt: answer.started_at ?? null,
      deadlineAt: answer.deadline_at ?? null,
    });
  }

  const mappedQuestions: TakeExamQuestion[] = questions.map((question) => {
    const options = (question.question_options ?? [])
      .slice()
      .sort((left, right) => {
        const leftDate = left.created_at ?? "";
        const rightDate = right.created_at ?? "";
        return leftDate.localeCompare(rightDate);
      })
      .map((option, index) => ({
        id: option.id,
        label: answerLabels[index] ?? "A",
        text: option.name ?? "",
      }));

    return {
      id: question.id,
      text: question.name ?? "Untitled question",
      type: parseQuestionType(question.type),
      points: question.points ?? 0,
      timerSeconds: question.timer_seconds ?? 0,
      options,
    };
  });

  const { data: attemptRow, error: attemptError } = await supabase
    .from("exam_attempts")
    .select(
      "id, answered_questions, total_questions, is_completed, completed_at, attempt_started_at, deadline_at, created_at",
    )
    .eq("subject_exam_id", examId)
    .eq("student_id", user.id)
    .maybeSingle();

  if (attemptError) {
    throw new Error(attemptError.message);
  }

  const attempt = attemptRow as AttemptRow | null;
  const totalPoints = mappedQuestions.reduce(
    (sum, question) => sum + question.points,
    0,
  );

  return {
    exam: {
      examId: exam.id,
      subjectId,
      title: exam.name ?? "Untitled Exam",
      description: exam.about ?? "",
      status: getExamStatus(exam.started_at, exam.ended_at),
      durationLabel: toDurationLabel(exam.started_at, exam.ended_at),
      startedAt: exam.started_at,
      endedAt: exam.ended_at,
      totalPoints,
      subjectName: subject?.name ?? "Subject",
    },
    questions: mappedQuestions,
    answers: Array.from(answerMap.values()),
    attempt: attempt
      ? {
          id: attempt.id,
          answeredQuestions: attempt.answered_questions ?? 0,
          totalQuestions:
            attempt.total_questions ?? mappedQuestions.length,
          isCompleted: Boolean(attempt.is_completed),
          completedAt: attempt.completed_at ?? null,
          attemptStartedAt:
            attempt.attempt_started_at ?? attempt.created_at ?? null,
          deadlineAt: attempt.deadline_at ?? null,
        }
      : null,
  };
}
