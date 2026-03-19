import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { CreateTopicInput } from "@/types/topics";

type CreateTopicResponse = {
  id: string;
};

export async function createTopic(
  payload: CreateTopicInput,
): Promise<CreateTopicResponse> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("topics")
    .insert({
      name: payload.name,
      about: payload.about ?? null,
      photo_url: payload.photoPath ?? null,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    throw new Error(error?.message ?? "Failed to create topic.");
  }

  return { id: data.id };
}
