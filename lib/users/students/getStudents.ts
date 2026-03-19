"use client";

import type { StudentListItem } from "@/types/users/students";

export async function getStudents(): Promise<StudentListItem[]> {
  const response = await fetch("/api/students", {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(payload?.error || "Failed to fetch students.");
  }

  const payload = (await response.json()) as { data?: StudentListItem[] };
  return payload.data ?? [];
}
