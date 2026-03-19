import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { UpdateTopicInput } from "@/types/topics";

type UpdateTopicResponse = {
  id: string;
};

const resolveStoragePath = (photoUrl: string | null) => {
  if (!photoUrl) return null;
  if (photoUrl.startsWith("http://") || photoUrl.startsWith("https://")) {
    const marker = "/topic-images/";
    const index = photoUrl.indexOf(marker);
    if (index === -1) return null;
    const pathWithQuery = photoUrl.slice(index + marker.length);
    const path = pathWithQuery.split("?")[0];
    return decodeURIComponent(path);
  }
  return photoUrl;
};

export async function updateTopic(
  payload: UpdateTopicInput,
): Promise<UpdateTopicResponse> {
  const supabase = createAdminClient();

  const { data: existing, error: existingError } = await supabase
    .from("topics")
    .select("photo_url")
    .eq("id", payload.topicId)
    .maybeSingle();

  if (existingError) {
    throw new Error(existingError.message);
  }

  const existingPhotoPath = resolveStoragePath(existing?.photo_url ?? null);

  const updatePayload: {
    name: string;
    about?: string | null;
    photo_url?: string | null;
  } = {
    name: payload.name,
  };

  if (typeof payload.about !== "undefined") {
    updatePayload.about = payload.about ?? null;
  }

  if (typeof payload.photoPath !== "undefined") {
    updatePayload.photo_url = payload.photoPath;
  }

  const { error } = await supabase
    .from("topics")
    .update(updatePayload)
    .eq("id", payload.topicId);

  if (error) {
    throw new Error(error.message);
  }

  if (
    typeof payload.photoPath !== "undefined" &&
    existingPhotoPath &&
    payload.photoPath !== existingPhotoPath
  ) {
    const { error: storageError } = await supabase.storage
      .from("topic-images")
      .remove([existingPhotoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  return { id: payload.topicId };
}
