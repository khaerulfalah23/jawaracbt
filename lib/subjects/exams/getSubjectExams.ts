"use client";

import { createClient } from "@/lib/supabase/client";
import type {
  GetSubjectExamsInput,
  SubjectExamItem,
  SubjectExamStatus,
  SubjectExamsSummary,
} from "@/types/subjects/exams";

const SIGNED_URL_TTL_SECONDS = 3600;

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

type ExamRow = {
  id: string;
  name: string | null;
  started_at: string | null;
  ended_at: string | null;
  created_at: string | null;
};

type AttemptRow = {
  subject_exam_id: string | null;
  is_completed?: boolean | null;
};

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

const resolveImageUrl = async (
  supabase: ReturnType<typeof createClient>,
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

const formatExamDate = (value?: string | null) => {
  if (!value) return "TBD";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "TBD";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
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

const buildAttemptCountMap = (rows: AttemptRow[]) => {
  return rows.reduce<Record<string, number>>((acc, row) => {
    if (!row.subject_exam_id) return acc;
    acc[row.subject_exam_id] = (acc[row.subject_exam_id] ?? 0) + 1;
    return acc;
  }, {});
};

export async function getSubjectExams(
  input: GetSubjectExamsInput,
): Promise<SubjectExamsSummary> {
  const supabase = createClient();

  const buildSubjectQuery = (useTeacherFilter: boolean) => {
    let subjectQuery = supabase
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
      .eq("id", input.subjectId);

    if (useTeacherFilter && input.teacherId) {
      subjectQuery = subjectQuery.eq("teacher_id", input.teacherId);
    }

    return subjectQuery.maybeSingle();
  };

  const initialSubjectQuery = await buildSubjectQuery(
    Boolean(input.teacherId),
  );
  let subjectRow = initialSubjectQuery.data ?? null;
  const subjectError = initialSubjectQuery.error;

  if (subjectError) {
    throw new Error(subjectError.message);
  }

  if (!subjectRow && input.teacherId) {
    const fallback = await buildSubjectQuery(false);
    if (fallback.error) {
      throw new Error(fallback.error.message);
    }
    subjectRow = fallback.data ?? null;
  }

  if (!subjectRow) {
    throw new Error("Subject not found.");
  }

  const subject = subjectRow as SubjectRow;
  const topic = resolveRelation(subject.topic);
  const teacher = resolveRelation(subject.teacher);

  const { data: exams, error: examsError } = await supabase
    .from("subject_exams")
    .select("id, name, started_at, ended_at, created_at")
    .eq("subject_id", input.subjectId)
    .order("created_at", { ascending: false });

  if (examsError) {
    throw new Error(examsError.message);
  }

  const examRows = (exams ?? []) as ExamRow[];
  const examIds = examRows.map((exam) => exam.id);

  const { data: attempts, error: attemptsError } = examIds.length
    ? await supabase
        .from("exam_attempts")
        .select("subject_exam_id")
        .in("subject_exam_id", examIds)
    : { data: [], error: null };

  if (attemptsError) {
    throw new Error(attemptsError.message);
  }

  const attemptCounts = buildAttemptCountMap(
    (attempts ?? []) as AttemptRow[],
  );

  const completedExamIds = new Set<string>();
  if (input.studentId && examIds.length > 0) {
    const { data: studentAttempts, error: studentAttemptsError } =
      await supabase
        .from("exam_attempts")
        .select("subject_exam_id, is_completed")
        .in("subject_exam_id", examIds)
        .eq("student_id", input.studentId);

    if (studentAttemptsError) {
      throw new Error(studentAttemptsError.message);
    }

    (studentAttempts ?? []).forEach((row) => {
      if (row.subject_exam_id && row.is_completed) {
        completedExamIds.add(row.subject_exam_id);
      }
    });
  }

  const [subjectPhotoUrl, teacherPhotoUrl] = await Promise.all([
    resolveImageUrl(supabase, "subject-images", subject.photo_url),
    resolveImageUrl(supabase, "profile-images", teacher?.photo_url ?? null),
  ]);

  const examItems: SubjectExamItem[] = examRows.map((exam) => ({
    id: exam.id,
    title: exam.name ?? "Untitled Exam",
    status: getExamStatus(exam.started_at, exam.ended_at),
    dueDate: formatExamDate(exam.ended_at ?? exam.started_at),
    studentsCount: attemptCounts[exam.id] ?? 0,
    startedAt: exam.started_at,
    endedAt: exam.ended_at,
    isCompleted: completedExamIds.has(exam.id),
  }));

  const activeExams = examItems.filter((exam) => exam.status === "active").length;

  return {
    subject: {
      id: subject.id,
      name: subject.name ?? "Untitled Subject",
      imageUrl: subjectPhotoUrl,
      category: topic?.name ?? "General",
      totalExams: examItems.length,
      activeExams,
    },
    teacher: teacher?.id
      ? {
          id: teacher.id,
          name: teacher.name ?? "Unassigned",
          email: teacher.email ?? "-",
          photoUrl: teacherPhotoUrl,
          highlights: [],
        }
      : null,
    exams: examItems,
  };
}
