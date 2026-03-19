import type { TopicsSummary } from "@/types/topics";

export async function getTopics(): Promise<TopicsSummary> {
  const response = await fetch("/api/topics", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(payload?.error || "Failed to fetch topics.");
  }

  const payload = (await response.json()) as { data?: TopicsSummary };
  return (
    payload.data ?? {
      topics: [],
      totalSubjects: 0,
    }
  );
}
