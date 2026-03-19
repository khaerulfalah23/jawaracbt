"use client";

import { useQuery } from "@tanstack/react-query";
import { getStudents } from "@/lib/users/students/getStudents";

export function useStudents() {
  return useQuery({
    queryKey: ["students"],
    queryFn: getStudents,
    staleTime: 60_000,
  });
}
