import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type DeleteTopicResponse = {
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

export async function deleteTopic(
  topicId: string,
): Promise<DeleteTopicResponse> {
  const supabase = createAdminClient();

  const { data: topic, error: topicError } = await supabase
    .from("topics")
    .select("photo_url")
    .eq("id", topicId)
    .maybeSingle();

  if (topicError) {
    throw new Error(topicError.message);
  }

  const photoPath = resolveStoragePath(topic?.photo_url ?? null);

  if (photoPath) {
    const { error: storageError } = await supabase.storage
      .from("topic-images")
      .remove([photoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  const { error } = await supabase.from("topics").delete().eq("id", topicId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: topicId };
}
