"use client";

import type { ClassroomsSummary, GetClassroomsInput } from "@/types/classrooms";

export async function getClassrooms(
  input: GetClassroomsInput = {},
): Promise<ClassroomsSummary> {
  const params = new URLSearchParams();
  if (input.studentId) {
    params.set("studentId", input.studentId);
  }
  if (input.teacherId) {
    params.set("teacherId", input.teacherId);
  }

  const response = await fetch(`/api/classrooms?${params.toString()}`, {
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as
      | { error?: string }
      | null;
    throw new Error(payload?.error || "Failed to fetch classrooms.");
  }

  const payload = (await response.json()) as { data?: ClassroomsSummary };
  return (
    payload.data ?? {
      classrooms: [],
      stats: {
        totalClassrooms: 0,
        activeClassrooms: 0,
        totalStudents: 0,
        recentClassrooms: 0,
      },
    }
  );
}
