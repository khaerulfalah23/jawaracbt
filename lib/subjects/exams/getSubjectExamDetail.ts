import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { SubjectExamDetail } from "@/types/subjects/exams";

const formatDateInput = (value?: string | null) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
};

export async function getSubjectExamDetail(
  examId: string,
): Promise<SubjectExamDetail> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subject_exams")
    .select("id, subject_id, name, about, started_at, ended_at")
    .eq("id", examId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Exam not found.");
  }

  return {
    id: data.id,
    subjectId: data.subject_id,
    name: data.name ?? "",
    about: data.about ?? "",
    startedAt: formatDateInput(data.started_at),
    endedAt: formatDateInput(data.ended_at),
  };
}
