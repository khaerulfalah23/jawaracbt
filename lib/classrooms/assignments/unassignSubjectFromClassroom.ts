import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function unassignSubjectFromClassroom(
  classroomId: string,
  subjectId: string,
) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("class_subjects")
    .delete()
    .eq("class_room_id", classroomId)
    .eq("subject_id", subjectId);

  if (error) {
    throw new Error(error.message);
  }

  return { classroomId, subjectId };
}
