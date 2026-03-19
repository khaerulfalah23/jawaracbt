import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type {
  SubjectExamOverview,
  SubjectExamQuestion,
  SubjectExamStatus,
  SubjectExamStudent,
  SubjectExamStudentResult,
  SubjectExamStudentStatus,
} from "@/types/subjects/exams";
import type { SupabaseClient } from "@supabase/supabase-js";

const SIGNED_URL_TTL_SECONDS = 3600;

type ExamRow = {
  id: string;
  subject_id: string | null;
  name: string | null;
  started_at: string | null;
  ended_at: string | null;
};

type SubjectRow = {
  id: string;
  name: string | null;
  photo_url: string | null;
  topic:
    | {
        id: string | null;
        name: string | null;
      }
    | {
        id: string | null;
        name: string | null;
      }[]
    | null;
  teacher:
    | {
        id: string | null;
        name: string | null;
        email: string | null;
        photo_url: string | null;
      }
    | {
        id: string | null;
        name: string | null;
        email: string | null;
        photo_url: string | null;
      }[]
    | null;
};

type QuestionRow = {
  id: string;
  name: string | null;
  type: string | null;
  points: number | null;
};

type AttemptRow = {
  student_id: string | null;
  is_completed: boolean | null;
  answered_questions: number | null;
  student:
    | {
        id: string | null;
        name: string | null;
        email: string | null;
        photo_url: string | null;
      }
    | {
        id: string | null;
        name: string | null;
        email: string | null;
        photo_url: string | null;
      }[]
    | null;
};

type AnswerRow = {
  student_id: string | null;
  has_passed: boolean | null;
  points_earned: number | null;
};

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

const resolveImageUrl = async (
  supabase: SupabaseClient,
  bucket: string,
  path?: string | null,
) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) return null;
  return data?.signedUrl ?? null;
};

const formatDateLabel = (value?: string | null) => {
  if (!value) return "TBD";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBD";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

const toDurationLabel = (startedAt?: string | null, endedAt?: string | null) => {
  if (!startedAt || !endedAt) return "-";
  const start = new Date(startedAt);
  const end = new Date(endedAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return "-";
  if (end < start) return "-";

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  if (diffDays === 0) return "Same day";
  if (diffDays === 1) return "1 day";
  return `${diffDays} days`;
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

const parseQuestionType = (value?: string | null): "multiple-choice" | "essay" => {
  if (!value) return "essay";
  const normalized = value.toLowerCase();
  if (normalized.includes("choice")) return "multiple-choice";
  return "essay";
};

export async function getSubjectExamOverview(
  examId: string,
): Promise<SubjectExamOverview> {
  const supabase = createAdminClient();

  const { data: examRow, error: examError } = await supabase
    .from("subject_exams")
    .select("id, subject_id, name, started_at, ended_at")
    .eq("id", examId)
    .maybeSingle();

  if (examError) {
    throw new Error(examError.message);
  }

  if (!examRow) {
    throw new Error("Exam not found.");
  }

  const exam = examRow as ExamRow;
  if (!exam.subject_id) {
    throw new Error("Exam is missing a subject.");
  }

  const { data: subjectRow, error: subjectError } = await supabase
    .from("subjects")
    .select(
      `
        id,
        name,
        photo_url,
        topic:topics (id, name),
        teacher:profiles (id, name, email, photo_url)
      `,
    )
    .eq("id", exam.subject_id)
    .maybeSingle();

  if (subjectError) {
    throw new Error(subjectError.message);
  }

  if (!subjectRow) {
    throw new Error("Subject not found.");
  }

  const subject = subjectRow as SubjectRow;
  const topic = resolveRelation(subject.topic);
  const teacher = resolveRelation(subject.teacher);

  const { count: totalExams, error: totalExamsError } = await supabase
    .from("subject_exams")
    .select("id", { count: "exact", head: true })
    .eq("subject_id", exam.subject_id);

  if (totalExamsError) {
    throw new Error(totalExamsError.message);
  }

  const examsCount = totalExams ?? 0;

  const { data: questionRows, error: questionsError } = await supabase
    .from("exam_questions")
    .select("id, name, type, points")
    .eq("subject_exam_id", exam.id)
    .order("created_at", { ascending: true });

  if (questionsError) {
    throw new Error(questionsError.message);
  }

  const questions = (questionRows ?? []) as QuestionRow[];
  const questionIds = questions.map((question) => question.id);
  const totalPoints = questions.reduce(
    (sum, question) => sum + (question.points ?? 0),
    0,
  );

  const { data: attemptRows, error: attemptsError } = await supabase
    .from("exam_attempts")
    .select(
      `
        student_id,
        is_completed,
        answered_questions,
        student:profiles (id, name, email, photo_url)
      `,
    )
    .eq("subject_exam_id", exam.id);

  if (attemptsError) {
    throw new Error(attemptsError.message);
  }

  const attempts = (attemptRows ?? []) as AttemptRow[];
  const studentIds = attempts
    .map((attempt) => attempt.student_id)
    .filter((id): id is string => Boolean(id));

  const { data: answers, error: answersError } =
    questionIds.length && studentIds.length
      ? await supabase
          .from("question_answers")
          .select("student_id, has_passed, points_earned")
          .in("exam_question_id", questionIds)
          .in("student_id", studentIds)
      : { data: [], error: null };

  if (answersError) {
    throw new Error(answersError.message);
  }

  const answerRows = (answers ?? []) as AnswerRow[];
  const answerMap = new Map<
    string,
    { score: number; hasFailed: boolean; hasUnknown: boolean; count: number }
  >();

  for (const row of answerRows) {
    if (!row.student_id) continue;
    const current = answerMap.get(row.student_id) ?? {
      score: 0,
      hasFailed: false,
      hasUnknown: false,
      count: 0,
    };
    current.score += row.points_earned ?? 0;
    current.count += 1;
    if (row.has_passed === false) {
      current.hasFailed = true;
    }
    if (row.has_passed === null) {
      current.hasUnknown = true;
    }
    answerMap.set(row.student_id, current);
  }

  const subjectImageUrlPromise = resolveImageUrl(
    supabase,
    "subject-images",
    subject.photo_url,
  );
  const teacherImageUrlPromise = resolveImageUrl(
    supabase,
    "profile-images",
    teacher?.photo_url ?? null,
  );
  const studentPhotoPromises = attempts.map((attempt) => {
    const student = resolveRelation(attempt.student);
    return resolveImageUrl(
      supabase,
      "profile-images",
      student?.photo_url ?? null,
    );
  });

  const [subjectImageUrl, teacherImageUrl, studentPhotoUrls] =
    await Promise.all([
      subjectImageUrlPromise,
      teacherImageUrlPromise,
      Promise.all(studentPhotoPromises),
    ]);

  const questionItems: SubjectExamQuestion[] = questions.map(
    (question, index) => ({
      id: question.id,
      number: index + 1,
      type: parseQuestionType(question.type),
      text: question.name ?? "Untitled question",
      points: question.points ?? 0,
    }),
  );

  const students: SubjectExamStudent[] = attempts.map((attempt, index) => {
    const student = resolveRelation(attempt.student);
    const studentId = student?.id ?? attempt.student_id ?? `${index}`;
    const answered = attempt.answered_questions ?? 0;
    const status: SubjectExamStudentStatus = attempt.is_completed
      ? "completed"
      : answered > 0
        ? "in-progress"
        : "not-started";

    const answersForStudent = answerMap.get(studentId);
    const score = answersForStudent ? answersForStudent.score : null;

    let result: SubjectExamStudentResult = "pending";
    if (attempt.is_completed && answersForStudent?.count) {
      if (answersForStudent.hasUnknown) {
        result = "pending";
      } else {
        result = answersForStudent.hasFailed ? "not-passed" : "passed";
      }
    }

    return {
      id: studentId,
      name: student?.name ?? "Unnamed Student",
      email: student?.email ?? "-",
      photoUrl: studentPhotoUrls[index] ?? null,
      status,
      result,
      score,
    };
  });

  const status = getExamStatus(exam.started_at, exam.ended_at);
  const dueDateLabel = formatDateLabel(exam.ended_at ?? exam.started_at);

  return {
    examId: exam.id,
    subjectId: exam.subject_id,
    title: exam.name ?? "Untitled Exam",
    stats: {
      status,
      totalPoints,
      durationLabel: toDurationLabel(exam.started_at, exam.ended_at),
      dueDateLabel,
    },
    subject: {
      id: subject.id,
      name: subject.name ?? "Untitled Subject",
      category: topic?.name ?? "General",
      imageUrl: subjectImageUrl,
      studentsEnrolled: students.length,
      totalExams: examsCount,
    },
    teacher: teacher?.id
      ? {
          id: teacher.id,
          name: teacher.name ?? "Unassigned",
          email: teacher.email ?? "-",
          photoUrl: teacherImageUrl,
          achievements: [],
        }
      : null,
    questions: questionItems,
    students,
  };
}
