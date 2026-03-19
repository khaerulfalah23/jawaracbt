import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type DeleteStudentResponse = {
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

export async function deleteStudent(
  studentId: string,
): Promise<DeleteStudentResponse> {
  const supabase = createAdminClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("photo_url")
    .eq("id", studentId)
    .maybeSingle();

  if (profileError) {
    throw new Error(profileError.message);
  }

  const photoPath = resolveStoragePath(profile?.photo_url ?? null);
  if (photoPath) {
    const { error: storageError } = await supabase.storage
      .from("profile-images")
      .remove([photoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  const { error } = await supabase.auth.admin.deleteUser(studentId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: studentId };
}
