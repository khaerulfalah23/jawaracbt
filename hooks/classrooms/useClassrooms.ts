"use client";

import { useQuery } from "@tanstack/react-query";
import { getClassrooms } from "@/lib/classrooms/core/getClassrooms";
import type { GetClassroomsInput } from "@/types/classrooms";

export function useClassrooms(input?: GetClassroomsInput) {
  return useQuery({
    queryKey: [
      "classrooms",
      input?.studentId ?? null,
      input?.teacherId ?? null,
    ],
    queryFn: () => getClassrooms(input),
    staleTime: 60_000,
  });
}
