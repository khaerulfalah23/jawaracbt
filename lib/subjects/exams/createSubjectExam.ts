import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { CreateSubjectExamInput } from "@/types/subjects/exams";

type CreateSubjectExamResponse = {
  id: string;
};

export async function createSubjectExam(
  payload: CreateSubjectExamInput,
): Promise<CreateSubjectExamResponse> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("subject_exams")
    .insert({
      subject_id: payload.subjectId,
      name: payload.name,
      about: payload.about ?? null,
      started_at: payload.startedAt ?? null,
      ended_at: payload.endedAt ?? null,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    throw new Error(error?.message ?? "Failed to create exam.");
  }

  return { id: data.id };
}
