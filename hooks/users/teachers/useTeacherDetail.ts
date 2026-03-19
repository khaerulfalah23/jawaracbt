"use client";

import { useQuery } from "@tanstack/react-query";
import { getTeacherDetail } from "@/lib/users/teachers/getTeacherDetail";
import type { TeacherDetailResult } from "@/types/users/teachers";

export function useTeacherDetail(
  teacherId: string | undefined,
) {
  return useQuery<TeacherDetailResult, Error>({
    queryKey: ["teacher-detail", teacherId],
    queryFn: () => {
      if (!teacherId) {
        throw new Error("Teacher ID is required.");
      }
      return getTeacherDetail(teacherId);
    },
    enabled: Boolean(teacherId),
    staleTime: 60_000,
  });
}
