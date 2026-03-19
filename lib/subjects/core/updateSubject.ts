import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { UpdateSubjectInput } from "@/types/subjects";

const resolveStoragePath = (fileUrl: string | null) => {
  if (!fileUrl) return null;
  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    const marker = "/subject-images/";
    const index = fileUrl.indexOf(marker);
    if (index === -1) return null;
    const pathWithQuery = fileUrl.slice(index + marker.length);
    const path = pathWithQuery.split("?")[0];
    return decodeURIComponent(path);
  }
  return fileUrl;
};

export async function updateSubject(payload: UpdateSubjectInput) {
  const supabase = createAdminClient();
  const shouldHandlePhoto = payload.photoPath !== undefined;
  let existingPhotoPath: string | null = null;

  if (shouldHandlePhoto) {
    const { data, error } = await supabase
      .from("subjects")
      .select("photo_url")
      .eq("id", payload.subjectId)
      .maybeSingle();

    if (error) {
      throw new Error(error.message);
    }

    existingPhotoPath = resolveStoragePath(data?.photo_url ?? null);
  }

  const updates: Record<string, unknown> = {
    name: payload.name,
    tagline: payload.tagline ?? null,
    about: payload.about ?? null,
    topic_id: payload.topicId,
    teacher_id: payload.teacherId,
    updated_at: new Date().toISOString(),
  };

  if (payload.photoPath !== undefined) {
    updates.photo_url = payload.photoPath;
  }

  if (payload.contentPaths !== undefined) {
    updates.content_url = payload.contentPaths;
  }

  const { data, error } = await supabase
    .from("subjects")
    .update(updates)
    .eq("id", payload.subjectId)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data?.id) {
    throw new Error("Failed to update subject.");
  }

  if (
    shouldHandlePhoto &&
    existingPhotoPath &&
    existingPhotoPath !== payload.photoPath
  ) {
    const { error: storageError } = await supabase.storage
      .from("subject-images")
      .remove([existingPhotoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  return data;
}
