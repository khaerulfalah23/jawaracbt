"use client";

import { useQuery } from "@tanstack/react-query";
import { getTopics } from "@/lib/topics/getTopics";

export function useTopics() {
  return useQuery({
    queryKey: ["topics"],
    queryFn: getTopics,
    staleTime: 60_000,
  });
}
