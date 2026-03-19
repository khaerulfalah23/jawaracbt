import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function assignSubjectsToClassroom(
  classroomId: string,
  subjectIds: string[],
) {
  const supabase = createAdminClient();
  const uniqueIds = Array.from(new Set(subjectIds));

  const { error: deleteError } = await supabase
    .from("class_subjects")
    .delete()
    .eq("class_room_id", classroomId);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  if (uniqueIds.length === 0) {
    return { count: 0 };
  }

  const { error: insertError } = await supabase
    .from("class_subjects")
    .insert(
      uniqueIds.map((subjectId) => ({
        class_room_id: classroomId,
        subject_id: subjectId,
      })),
    );

  if (insertError) {
    throw new Error(insertError.message);
  }

  return { count: uniqueIds.length };
}
