"use client";

import { useQuery } from "@tanstack/react-query";
import { getClassroomDetailAction } from "@/actions/classrooms";

export function useClassroomDetail(classroomId: string | undefined) {
  return useQuery({
    queryKey: ["classroom-detail", classroomId],
    queryFn: async () => {
      if (!classroomId) {
        throw new Error("Classroom ID is required.");
      }
      const result = await getClassroomDetailAction({ classroomId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(classroomId),
    staleTime: 60_000,
  });
}
