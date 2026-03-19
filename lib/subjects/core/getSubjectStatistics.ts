import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { SubjectStatistics } from "@/types/subjects";

type ExamRow = {
  id: string;
  started_at: string | null;
  ended_at: string | null;
};

type QuestionRow = {
  id: string;
  points: number | null;
};

type AnswerRow = {
  exam_question_id: string | null;
  points_earned: number | null;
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

const roundToTenth = (value: number) => Math.round(value * 10) / 10;

export async function getSubjectStatistics(
  subjectId: string,
): Promise<SubjectStatistics> {
  const supabase = await createClient();

  const { data: examRows, error: examError } = await supabase
    .from("subject_exams")
    .select("id, started_at, ended_at")
    .eq("subject_id", subjectId);

  if (examError) {
    throw new Error(examError.message);
  }

  const exams = (examRows ?? []) as ExamRow[];
  const examIds = exams.map((exam) => exam.id);
  const totalExams = exams.length;
  const activeExams = exams.filter((exam) =>
    isExamActive(exam.started_at, exam.ended_at),
  ).length;

  let totalQuestions = 0;
  let averageScore = 0;

  if (examIds.length > 0) {
    const { data: questionRows, error: questionError } = await supabase
      .from("exam_questions")
      .select("id, points")
      .in("subject_exam_id", examIds);

    if (questionError) {
      throw new Error(questionError.message);
    }

    const questions = (questionRows ?? []) as QuestionRow[];
    totalQuestions = questions.length;

    if (questions.length > 0) {
      const questionPoints = new Map<string, number>();
      const questionIds = questions.map((question) => {
        questionPoints.set(question.id, question.points ?? 0);
        return question.id;
      });

      const { data: answerRows, error: answerError } = await supabase
        .from("question_answers")
        .select("exam_question_id, points_earned")
        .in("exam_question_id", questionIds);

      if (answerError) {
        throw new Error(answerError.message);
      }

      let earnedPoints = 0;
      let possiblePoints = 0;

      (answerRows ?? []).forEach((row) => {
        const answer = row as AnswerRow;
        if (!answer.exam_question_id) return;
        const maxPoints = questionPoints.get(answer.exam_question_id) ?? 0;
        const pointsEarned = answer.points_earned ?? 0;
        earnedPoints += pointsEarned;
        possiblePoints += maxPoints;
      });

      if (possiblePoints > 0) {
        averageScore = roundToTenth((earnedPoints / possiblePoints) * 100);
      }
    }
  }

  const { data: classLinks, error: classLinksError } = await supabase
    .from("class_subjects")
    .select("class_room_id")
    .eq("subject_id", subjectId);

  if (classLinksError) {
    throw new Error(classLinksError.message);
  }

  const classroomIds = (classLinks ?? [])
    .map((row) => (row as LinkRow).class_room_id)
    .filter((id): id is string => Boolean(id));

  let enrolledStudents = 0;

  if (classroomIds.length > 0) {
    const { data: studentLinks, error: studentLinksError } = await supabase
      .from("class_students")
      .select("student_id")
      .in("class_room_id", classroomIds);

    if (studentLinksError) {
      throw new Error(studentLinksError.message);
    }

    const uniqueStudents = new Set(
      (studentLinks ?? [])
        .map((row) => (row as StudentLinkRow).student_id)
        .filter((id): id is string => Boolean(id)),
    );

    enrolledStudents = uniqueStudents.size;
  }

  return {
    totalExams,
    activeExams,
    totalQuestions,
    enrolledStudents,
    averageScore,
  };
}
