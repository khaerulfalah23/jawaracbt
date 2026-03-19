"use client";

import { useQuery } from "@tanstack/react-query";
import { getSubjectExams } from "@/lib/subjects/exams/getSubjectExams";
import type { GetSubjectExamsInput } from "@/types/subjects/exams";

export function useSubjectExams(input: GetSubjectExamsInput) {
  return useQuery({
    queryKey: [
      "subject-exams",
      input.subjectId,
      input.teacherId ?? "all",
      input.studentId ?? "all",
    ],
    queryFn: () => getSubjectExams(input),
    staleTime: 60_000,
  });
}
