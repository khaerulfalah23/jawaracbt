import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { UpdateSubjectExamInput } from "@/types/subjects/exams";

type UpdateSubjectExamResponse = {
  id: string;
};

export async function updateSubjectExam(
  payload: UpdateSubjectExamInput,
): Promise<UpdateSubjectExamResponse> {
  const supabase = await createClient();

  const { error } = await supabase
    .from("subject_exams")
    .update({
      name: payload.name,
      about: payload.about ?? null,
      started_at: payload.startedAt ?? null,
      ended_at: payload.endedAt ?? null,
    })
    .eq("id", payload.examId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: payload.examId };
}
