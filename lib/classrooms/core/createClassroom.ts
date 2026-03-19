import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { CreateClassroomInput } from "@/types/classrooms";

type CreateClassroomResponse = {
  id: string;
};

export async function createClassroom(
  payload: CreateClassroomInput,
): Promise<CreateClassroomResponse> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("class_rooms")
    .insert({
      name: payload.name,
      grade: payload.grade,
      photo_url: payload.photoPath ?? null,
    })
    .select("id")
    .single();

  if (error || !data?.id) {
    throw new Error(error?.message ?? "Failed to create classroom.");
  }

  return { id: data.id };
}
