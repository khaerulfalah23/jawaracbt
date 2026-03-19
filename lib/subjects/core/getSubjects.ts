"use client";

import type { GetSubjectsInput, SubjectsSummary } from "@/types/subjects";

export async function getSubjects(
  input: GetSubjectsInput = {},
): Promise<SubjectsSummary> {
  const params = new URLSearchParams();
  if (input.topicId) {
    params.set("topicId", input.topicId);
  }
  if (input.teacherId) {
    params.set("teacherId", input.teacherId);
  }

  const response = await fetch(`/api/subjects?${params.toString()}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(payload?.error || "Failed to fetch subjects.");
  }

  const payload = (await response.json()) as { data?: SubjectsSummary };
  return (
    payload.data ?? {
      subjects: [],
      stats: {
        totalSubjects: 0,
        activeSubjects: 0,
        teachersAssigned: 0,
        recentSubjects: 0,
      },
    }
  );
}
