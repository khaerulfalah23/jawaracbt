"use client";

import { useQuery } from "@tanstack/react-query";
import { getSubjects } from "@/lib/subjects/core/getSubjects";
import type { GetSubjectsInput } from "@/types/subjects";

export function useSubjects(filters: GetSubjectsInput = {}) {
  return useQuery({
    queryKey: [
      "subjects",
      filters.topicId ?? "all",
      filters.teacherId ?? "all",
    ],
    queryFn: () => getSubjects(filters),
    staleTime: 60_000,
  });
}
