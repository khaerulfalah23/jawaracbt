import "server-only";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  ExamAnswerData,
  ExamAnswerQuestion,
  SubjectExamQuestionInputType,
} from "@/types/subjects/exams";

type ExamRow = {
  id: string;
  subject_id: string | null;
  name: string | null;
  about: string | null;
  subject:
    | {
        name: string | null;
      }
    | {
        name: string | null;
      }[]
    | null;
};

type QuestionOptionRow = {
  id: string;
  name: string | null;
  is_correct: boolean | null;
  created_at: string | null;
};

type QuestionRow = {
  id: string;
  name: string | null;
  type: string | null;
  points: number | null;
  timer_seconds: number | null;
  created_at: string | null;
  question_options: QuestionOptionRow[] | null;
};

type AnswerRow = {
  exam_question_id: string;
  selected_option_id: string | null;
  answer_text: string | null;
  points_earned: number | null;
  has_passed: boolean | null;
};

type AttemptRow = {
  answered_questions: number | null;
  total_questions: number | null;
  is_completed: boolean | null;
  completed_at: string | null;
  attempt_started_at: string | null;
  created_at: string | null;
};

const answerLabels = ["A", "B", "C", "D"] as const;
const SIGNED_URL_TTL_SECONDS = 3600;

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

const parseQuestionType = (
  value?: string | null,
): SubjectExamQuestionInputType => {
  if (!value) return "essay";
  const normalized = value.toLowerCase();
  return normalized.includes("choice") ? "multiple_choice" : "essay";
};

export async function getExamAnswers(
  examId: string,
  studentId?: string | null,
): Promise<ExamAnswerData> {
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

  const admin = createAdminClient();

  const { data: examRow, error: examError } = await supabase
    .from("subject_exams")
    .select("id, subject_id, name, about, subject:subjects (name)")
    .eq("id", examId)
    .maybeSingle();

  if (examError) {
    throw new Error(examError.message);
  }

  if (!examRow?.subject_id) {
    throw new Error("Exam not found.");
  }

  const exam = examRow as ExamRow;
  const subject = resolveRelation(exam.subject);
  const targetStudentId = studentId ?? user.id;

  const { data: questionRows, error: questionsError } = await admin
    .from("exam_questions")
    .select(
      "id, name, type, points, timer_seconds, created_at, question_options (id, name, is_correct, created_at)",
    )
    .eq("subject_exam_id", examId)
    .order("created_at", { ascending: true });

  if (questionsError) {
    throw new Error(questionsError.message);
  }

  const questions = (questionRows ?? []) as QuestionRow[];
  const questionIds = questions.map((question) => question.id);

  const { data: answerRows, error: answersError } = questionIds.length
    ? await supabase
        .from("question_answers")
        .select(
          "exam_question_id, selected_option_id, answer_text, points_earned, has_passed",
        )
        .in("exam_question_id", questionIds)
        .eq("student_id", targetStudentId)
    : { data: [], error: null };

  if (answersError) {
    throw new Error(answersError.message);
  }

  const { data: attemptRow, error: attemptError } = await supabase
    .from("exam_attempts")
    .select(
      "answered_questions, total_questions, is_completed, completed_at, attempt_started_at, created_at",
    )
    .eq("subject_exam_id", examId)
    .eq("student_id", targetStudentId)
    .maybeSingle();

  if (attemptError) {
    throw new Error(attemptError.message);
  }

  const answerMap = new Map<string, AnswerRow>();
  (answerRows ?? []).forEach((answer) => {
    answerMap.set(answer.exam_question_id, answer as AnswerRow);
  });

  const mappedQuestions: ExamAnswerQuestion[] = questions.map(
    (question, index) => {
      const answer = answerMap.get(question.id) ?? null;
      const options = (question.question_options ?? [])
        .slice()
        .sort((left, right) => {
          const leftDate = left.created_at ?? "";
          const rightDate = right.created_at ?? "";
          return leftDate.localeCompare(rightDate);
        })
        .map((option, optIndex) => ({
          id: option.id,
          label: answerLabels[optIndex] ?? "A",
          text: option.name ?? "",
          isCorrect: Boolean(option.is_correct),
          isSelected: option.id === (answer?.selected_option_id ?? null),
        }));

      const questionType = parseQuestionType(question.type);
      let isCorrect: boolean | null = null;

      if (questionType === "multiple_choice") {
        const selectedOption = options.find((option) => option.isSelected);
        if (selectedOption) {
          isCorrect = selectedOption.isCorrect;
        }
      } else if (answer?.has_passed !== null && answer?.has_passed !== undefined) {
        isCorrect = answer.has_passed;
      }

      return {
        id: question.id,
        number: index + 1,
        type: questionType,
        text: question.name ?? "Untitled question",
        points: question.points ?? 0,
        options,
        studentAnswerText: answer?.answer_text ?? null,
        pointsEarned: answer?.points_earned ?? null,
        isCorrect,
      };
    },
  );

  const totalPoints = mappedQuestions.reduce(
    (sum, question) => sum + question.points,
    0,
  );
  const totalDurationSeconds = questions.reduce(
    (sum, question) => sum + (question.timer_seconds ?? 0),
    0,
  );

  const attempt = attemptRow as AttemptRow | null;

  const { data: studentProfile } = await admin
    .from("profiles")
    .select("id, name, email, photo_url")
    .eq("id", targetStudentId)
    .maybeSingle();

  let avatarUrl: string | null = null;
  const photoPath = studentProfile?.photo_url ?? null;
  if (photoPath) {
    if (photoPath.startsWith("http://") || photoPath.startsWith("https://")) {
      avatarUrl = photoPath;
    } else {
      const { data, error } = await admin.storage
        .from("profile-images")
        .createSignedUrl(photoPath, SIGNED_URL_TTL_SECONDS);
      if (!error) {
        avatarUrl = data?.signedUrl ?? null;
      }
    }
  }

  return {
    exam: {
      examId: exam.id,
      subjectId: exam.subject_id ?? "",
      title: exam.name ?? "Untitled Exam",
      description: exam.about ?? "",
      subjectName: subject?.name ?? "Subject",
      totalPoints,
      totalDurationSeconds,
    },
    questions: mappedQuestions,
    attempt: attempt
      ? {
          answeredQuestions: attempt.answered_questions ?? 0,
          totalQuestions:
            attempt.total_questions ?? mappedQuestions.length,
          isCompleted: Boolean(attempt.is_completed),
          completedAt: attempt.completed_at ?? null,
          attemptStartedAt:
            attempt.attempt_started_at ?? attempt.created_at ?? null,
        }
      : null,
    student: studentProfile?.id
      ? {
          id: studentProfile.id,
          name: studentProfile.name ?? "Student",
          email: studentProfile.email ?? "",
          avatarUrl,
        }
      : null,
  };
}
