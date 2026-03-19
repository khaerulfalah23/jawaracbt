import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { CreateSubjectInput } from "@/types/subjects";

type CreateSubjectResponse = {
  id: string;
};

export async function createSubject(
  payload: CreateSubjectInput,
): Promise<CreateSubjectResponse> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("subjects")
    .insert({
      name: payload.name,
      tagline: payload.tagline ?? null,
      about: payload.about ?? null,
      topic_id: payload.topicId,
      teacher_id: payload.teacherId,
      photo_url: payload.photoPath ?? null,
      content_url: payload.contentPaths ?? null,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    throw new Error(error?.message ?? "Failed to create subject.");
  }

  return { id: data.id };
}
