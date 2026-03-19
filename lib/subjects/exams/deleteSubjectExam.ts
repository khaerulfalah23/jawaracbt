import "server-only";

import { createClient } from "@/lib/supabase/server";

export async function deleteSubjectExam(examId: string) {
  const supabase = await createClient();

  const { error } = await supabase
    .from("subject_exams")
    .delete()
    .eq("id", examId);

  if (error) {
    throw new Error(error.message);
  }

  return { examId };
}
