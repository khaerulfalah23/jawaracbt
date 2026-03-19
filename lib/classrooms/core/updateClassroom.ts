import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { UpdateClassroomInput } from "@/types/classrooms";

const resolveStoragePath = (fileUrl: string | null) => {
  if (!fileUrl) return null;
  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    const marker = "/classroom-images/";
    const index = fileUrl.indexOf(marker);
    if (index === -1) return null;
    const pathWithQuery = fileUrl.slice(index + marker.length);
    const path = pathWithQuery.split("?")[0];
    return decodeURIComponent(path);
  }
  return fileUrl;
};

export async function updateClassroom(payload: UpdateClassroomInput) {
  const supabase = createAdminClient();
  const shouldHandlePhoto = payload.photoPath !== undefined;
  let existingPhotoPath: string | null = null;

  if (shouldHandlePhoto) {
    const { data, error } = await supabase
      .from("class_rooms")
      .select("photo_url")
      .eq("id", payload.classroomId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    existingPhotoPath = resolveStoragePath(data?.photo_url ?? null);
  }

  const updates: Record<string, unknown> = {
    name: payload.name,
    grade: payload.grade,
    updated_at: new Date().toISOString(),
  };

  if (payload.photoPath !== undefined) {
    updates.photo_url = payload.photoPath;
  }

  const { data, error } = await supabase
    .from("class_rooms")
    .update(updates)
    .eq("id", payload.classroomId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data?.id) {
    throw new Error("Failed to update classroom.");
  }

  if (
    shouldHandlePhoto &&
    existingPhotoPath &&
    existingPhotoPath !== payload.photoPath
  ) {
    const { error: storageError } = await supabase.storage
      .from("classroom-images")
      .remove([existingPhotoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  return data;
}
