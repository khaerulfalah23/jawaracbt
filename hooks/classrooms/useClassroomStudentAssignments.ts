"use client";

import { useQuery } from "@tanstack/react-query";
import { getClassroomStudentAssignmentsAction } from "@/actions/classrooms";

export function useClassroomStudentAssignments(
  classroomId: string | undefined,
) {
  return useQuery({
    queryKey: ["classroom-student-assignments", classroomId],
    queryFn: async () => {
      if (!classroomId) {
        throw new Error("Classroom ID is required.");
      }
      const result = await getClassroomStudentAssignmentsAction({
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
