import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

export async function unassignStudentFromClassroom(
  classroomId: string,
  studentId: string,
) {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("class_students")
    .delete()
    .eq("class_room_id", classroomId)
    .eq("student_id", studentId);

  if (error) {
    throw new Error(error.message);
  }

  return { classroomId, studentId };
}
