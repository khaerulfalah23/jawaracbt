import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { UpdateClassroomStudentInput } from "@/types/classrooms";

const resolveStoragePath = (fileUrl: string | null) => {
  if (!fileUrl) return null;
  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    const marker = "/report-files/";
    const index = fileUrl.indexOf(marker);
    if (index === -1) return null;
    const pathWithQuery = fileUrl.slice(index + marker.length);
    const path = pathWithQuery.split("?")[0];
    return decodeURIComponent(path);
  }
  return fileUrl;
};

export async function updateClassroomStudent(
  payload: UpdateClassroomStudentInput,
) {
  const supabase = createAdminClient();
  const shouldUpdateReport = payload.reportPath !== undefined;
  let existingReportPath: string | null = null;

  if (shouldUpdateReport) {
    const { data, error } = await supabase
      .from("class_students")
      .select("rapport")
      .eq("class_room_id", payload.classroomId)
      .eq("student_id", payload.studentId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    existingReportPath = resolveStoragePath(data?.rapport ?? null);
  }

  const updates: Record<string, unknown> = {
    has_passed: payload.status === "passed",
    updated_at: new Date().toISOString(),
  };

  if (payload.reportPath !== undefined) {
    updates.rapport = payload.reportPath;
  }

  const { data, error } = await supabase
    .from("class_students")
    .update(updates)
    .eq("class_room_id", payload.classroomId)
    .eq("student_id", payload.studentId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data?.id) {
    throw new Error("Failed to update student status.");
  }

  if (
    shouldUpdateReport &&
    existingReportPath &&
    existingReportPath !== payload.reportPath
  ) {
    const { error: storageError } = await supabase.storage
      .from("report-files")
      .remove([existingReportPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  return { classroomId: payload.classroomId, studentId: payload.studentId };
}
