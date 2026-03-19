"use client";

import { useQuery } from "@tanstack/react-query";
import { getTopicDetailAction } from "@/actions/topics";

export function useTopicDetail(topicId: string | undefined) {
  return useQuery({
    queryKey: ["topic-detail", topicId],
    queryFn: async () => {
      if (!topicId) {
        throw new Error("Topic ID is required.");
      }
      const result = await getTopicDetailAction({ topicId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(topicId),
    staleTime: 60_000,
  });
}
