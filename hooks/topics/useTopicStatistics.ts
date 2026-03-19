"use client";

import { useQuery } from "@tanstack/react-query";
import { getTopicStatisticsAction } from "@/actions/topics";

export function useTopicStatistics(topicId: string | undefined) {
  return useQuery({
    queryKey: ["topic-statistics", topicId],
    queryFn: async () => {
      if (!topicId) {
        throw new Error("Topic ID is required.");
      }
      const result = await getTopicStatisticsAction({ topicId });
      if (!result.success) {
        throw new Error(result.message);
      }
      return result.data;
    },
    enabled: Boolean(topicId),
    staleTime: 60_000,
  });
}
