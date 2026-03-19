import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function assignStudentsToClassroom(
  classroomId: string,
  studentIds: string[],
) {
  const supabase = createAdminClient();
  const uniqueIds = Array.from(new Set(studentIds));

  const { error: deleteError } = await supabase
    .from("class_students")
    .delete()
    .eq("class_room_id", classroomId);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  if (uniqueIds.length === 0) {
    return { count: 0 };
  }

  const { error: insertError } = await supabase
    .from("class_students")
    .insert(
      uniqueIds.map((studentId) => ({
        class_room_id: classroomId,
        student_id: studentId,
      })),
    );

  if (insertError) {
    throw new Error(insertError.message);
  }

  return { count: uniqueIds.length };
}
