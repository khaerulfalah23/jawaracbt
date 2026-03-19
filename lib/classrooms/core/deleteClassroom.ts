import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type DeleteClassroomResponse = {
  id: string;
};

const resolveStoragePath = (fileUrl: string | null) => {
  if (!fileUrl) return null;
  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    const marker = "/classroom-images/";
    const index = fileUrl.indexOf(marker);
    if (index === -1) return null;
    const pathWithQuery = fileUrl.slice(index + marker.length);
    const path = pathWithQuery.split("?")[0];
    return decodeURIComponent(path);
  }
  return fileUrl;
};

export async function deleteClassroom(
  classroomId: string,
): Promise<DeleteClassroomResponse> {
  const supabase = createAdminClient();

  const { data: classroom, error: classroomError } = await supabase
    .from("class_rooms")
    .select("photo_url")
    .eq("id", classroomId)
    .maybeSingle();

  if (classroomError) {
    throw new Error(classroomError.message);
  }

  const photoPath = resolveStoragePath(classroom?.photo_url ?? null);

  if (photoPath) {
    const { error: storageError } = await supabase.storage
      .from("classroom-images")
      .remove([photoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  const { error } = await supabase
    .from("class_rooms")
    .delete()
    .eq("id", classroomId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: classroomId };
}
