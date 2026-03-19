import { createClient } from "@/lib/supabase/server";
import type { TopicListItem, TopicsSummary } from "@/types/topics";
import type { SupabaseClient } from "@supabase/supabase-js";

const SIGNED_URL_TTL_SECONDS = 3600;

type TopicRow = {
  id: string;
  name: string | null;
  about: string | null;
  photo_url: string | null;
  created_at: string | null;
};

const resolveImageUrl = async (
  supabase: SupabaseClient,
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

export async function getTopicsWithClient(
  supabase: SupabaseClient,
): Promise<TopicsSummary> {
  const { data: topics, error } = await supabase
    .from("topics")
    .select("id, name, about, photo_url, created_at")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const { count: totalSubjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id", { count: "exact", head: true });

  if (subjectsError) {
    throw new Error(subjectsError.message);
  }

  const imageUrls = await Promise.all(
    ((topics ?? []) as TopicRow[]).map((topic) =>
      resolveImageUrl(supabase, topic.photo_url),
    ),
  );

  const items: TopicListItem[] = ((topics ?? []) as TopicRow[]).map(
    (topic, index) => ({
      id: topic.id,
      name: topic.name ?? "Untitled Topic",
      about: topic.about ?? "",
      createdAt: topic.created_at ?? null,
      photoUrl: imageUrls[index] ?? null,
    }),
  );

  return {
    topics: items,
    totalSubjects: totalSubjects ?? 0,
  };
}

export async function getTopicsServer(): Promise<TopicsSummary> {
  const supabase = await createClient();
  return getTopicsWithClient(supabase);
}
