"use client";

import { useQuery } from "@tanstack/react-query";
import { getClassroomSubjectAssignmentsAction } from "@/actions/classrooms";

export function useClassroomSubjectAssignments(
  classroomId: string | undefined,
) {
  return useQuery({
    queryKey: ["classroom-subject-assignments", classroomId],
    queryFn: async () => {
      if (!classroomId) {
        throw new Error("Classroom ID is required.");
      }
      const result = await getClassroomSubjectAssignmentsAction({
        classroomId,
      });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(classroomId),
    staleTime: 60_000,
  });
}
