import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { UpdateTeacherPayload } from "@/types/users/teachers";

type UpdateTeacherResponse = {
  id: string;
};

export async function updateTeacher(
  payload: UpdateTeacherPayload,
): Promise<UpdateTeacherResponse> {
  const supabase = createAdminClient();

  const authUpdate: {
    email?: string;
    password?: string;
    user_metadata?: Record<string, string>;
  } = {
    email: payload.email,
    user_metadata: {
      name: payload.name,
      gender: payload.gender,
    },
  };

  if (payload.password) {
    authUpdate.password = payload.password;
  }

  const { error: authError } = await supabase.auth.admin.updateUserById(
    payload.teacherId,
    authUpdate,
  );

  if (authError) {
    throw new Error(authError.message);
  }

  const profileUpdate: {
    name: string;
    email: string;
    gender: string;
    photo_url?: string | null;
  } = {
    name: payload.name,
    email: payload.email,
    gender: payload.gender,
  };

  if (typeof payload.photoPath !== "undefined") {
    profileUpdate.photo_url = payload.photoPath;
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update(profileUpdate)
    .eq("id", payload.teacherId);

  if (profileError) {
    throw new Error(profileError.message);
  }

  return { id: payload.teacherId };
}
