import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { TopicDetail } from "@/types/topics";

const SIGNED_URL_TTL_SECONDS = 3600;

const formatDate = (value?: string | null) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

const resolveImageUrl = async (
  supabase: ReturnType<typeof createAdminClient>,
  path?: string | null,
) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from("topic-images")
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) return null;
  return data?.signedUrl ?? null;
};

export async function getTopicDetail(topicId: string): Promise<TopicDetail> {
  const supabase = createAdminClient();

  const { data: topic, error } = await supabase
    .from("topics")
    .select("id, name, about, photo_url, created_at, updated_at")
    .eq("id", topicId)
    .single();

  if (error || !topic) {
    throw new Error(error?.message ?? "Topic not found.");
  }

  const photoUrl = await resolveImageUrl(supabase, topic.photo_url);

  return {
    id: topic.id,
    name: topic.name ?? "Untitled Topic",
    about: topic.about ?? "",
    photoUrl,
    createdAt: formatDate(topic.created_at),
    updatedAt: formatDate(topic.updated_at),
  };
}
