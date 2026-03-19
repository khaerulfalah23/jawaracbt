import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { TopicStatistics } from "@/types/topics";

type SubjectRow = {
  id: string;
};

type ExamRow = {
  id: string;
  started_at: string | null;
  ended_at: string | null;
};

type LinkRow = {
  class_room_id: string | null;
};

type StudentLinkRow = {
  student_id: string | null;
};

const isExamActive = (startedAt: string | null, endedAt: string | null) => {
  const now = Date.now();
  const started = startedAt ? new Date(startedAt).getTime() : null;
  const ended = endedAt ? new Date(endedAt).getTime() : null;

  const startedOk = started === null || started <= now;
  const endedOk = ended === null || ended >= now;
  return startedOk && endedOk;
};

export async function getTopicStatistics(
  topicId: string,
): Promise<TopicStatistics> {
  const supabase = await createClient();

  const { data: subjectRows, error: subjectError } = await supabase
    .from("subjects")
    .select("id")
    .eq("topic_id", topicId);

  if (subjectError) {
    throw new Error(subjectError.message);
  }

  const subjects = (subjectRows ?? []) as SubjectRow[];
  const subjectIds = subjects.map((subject) => subject.id);

  if (subjectIds.length === 0) {
    return {
      relatedSubjects: 0,
      activeExams: 0,
      totalQuestions: 0,
      studentsEnrolled: 0,
    };
  }

  const { data: examRows, error: examError } = await supabase
    .from("subject_exams")
    .select("id, started_at, ended_at")
    .in("subject_id", subjectIds);

  if (examError) {
    throw new Error(examError.message);
  }

  const exams = (examRows ?? []) as ExamRow[];
  const activeExams = exams.filter((exam) =>
    isExamActive(exam.started_at, exam.ended_at),
  ).length;
  const examIds = exams.map((exam) => exam.id);

  const totalQuestions =
    examIds.length > 0
      ? (
          await supabase
            .from("exam_questions")
            .select("id", { count: "exact", head: true })
            .in("subject_exam_id", examIds)
        ).count ?? 0
      : 0;

  const { data: classLinks, error: classLinksError } = await supabase
    .from("class_subjects")
    .select("class_room_id")
    .in("subject_id", subjectIds);

  if (classLinksError) {
    throw new Error(classLinksError.message);
  }

  const classroomIds = (classLinks ?? [])
    .map((row) => (row as LinkRow).class_room_id)
    .filter((id): id is string => Boolean(id));

  const studentsEnrolled =
    classroomIds.length > 0
      ? (
          await supabase
            .from("class_students")
            .select("student_id")
            .in("class_room_id", classroomIds)
        ).data ?? []
      : [];

  const uniqueStudents = new Set(
    (studentsEnrolled as StudentLinkRow[])
      .map((row) => row.student_id)
      .filter((id): id is string => Boolean(id)),
  );

  return {
    relatedSubjects: subjectIds.length,
    activeExams,
    totalQuestions,
    studentsEnrolled: uniqueStudents.size,
  };
}
