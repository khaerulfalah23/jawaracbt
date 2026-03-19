import type { TeacherListItem } from "@/types/users/teachers";

export async function getTeachers(): Promise<TeacherListItem[]> {
  const response = await fetch("/api/teachers", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(payload?.error || "Failed to fetch teachers.");
  }

  const payload = (await response.json()) as { data?: TeacherListItem[] };
  return payload.data ?? [];
}
