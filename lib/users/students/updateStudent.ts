import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { UpdateStudentPayload } from "@/types/users/students";

type UpdateStudentResponse = {
  id: string;
};

const resolveStoragePath = (photoUrl: string | null) => {
  if (!photoUrl) return null;
  if (photoUrl.startsWith("http://") || photoUrl.startsWith("https://")) {
    const marker = "/profile-images/";
    const index = photoUrl.indexOf(marker);
    if (index === -1) return null;
    const pathWithQuery = photoUrl.slice(index + marker.length);
    const path = pathWithQuery.split("?")[0];
    return decodeURIComponent(path);
  }
  return photoUrl;
};

export async function updateStudent(
  payload: UpdateStudentPayload,
): Promise<UpdateStudentResponse> {
  const supabase = createAdminClient();

  const { data: existingProfile, error: existingProfileError } =
    await supabase
      .from("profiles")
      .select("photo_url")
      .eq("id", payload.studentId)
      .maybeSingle();

  if (existingProfileError) {
    throw new Error(existingProfileError.message);
  }

  const existingPhotoPath = resolveStoragePath(
    existingProfile?.photo_url ?? null,
  );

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
    payload.studentId,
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
    .eq("id", payload.studentId);

  if (profileError) {
    throw new Error(profileError.message);
  }

  if (
    typeof payload.photoPath !== "undefined" &&
    existingPhotoPath &&
    payload.photoPath !== existingPhotoPath
  ) {
    const { error: storageError } = await supabase.storage
      .from("profile-images")
      .remove([existingPhotoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  return { id: payload.studentId };
}
