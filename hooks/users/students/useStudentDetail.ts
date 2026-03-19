"use client";

import { useQuery } from "@tanstack/react-query";
import { getStudentDetailAction } from "@/actions/users/students";

export function useStudentDetail(studentId: string | undefined) {
  return useQuery({
    queryKey: ["student-detail", studentId],
    queryFn: async () => {
      if (!studentId) {
        throw new Error("Student ID is required.");
      }
      const result = await getStudentDetailAction({ studentId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(studentId),
    staleTime: 60_000,
  });
}
