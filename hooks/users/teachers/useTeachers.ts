"use client";

import { useQuery } from "@tanstack/react-query";
import { getTeachers } from "@/lib/users/teachers/getTeachers";

export function useTeachers() {
  return useQuery({
    queryKey: ["teachers"],
    queryFn: getTeachers,
    staleTime: 60_000,
  });
}
