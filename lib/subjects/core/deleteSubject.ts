import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";

type DeleteSubjectResponse = {
  id: string;
};

const resolveStoragePath = (fileUrl: string | null, bucket: string) => {
  if (!fileUrl) return null;
  if (fileUrl.startsWith("http://") || fileUrl.startsWith("https://")) {
    const marker = `/${bucket}/`;
    const index = fileUrl.indexOf(marker);
    if (index === -1) return null;
    const pathWithQuery = fileUrl.slice(index + marker.length);
    const path = pathWithQuery.split("?")[0];
    return decodeURIComponent(path);
  }
  return fileUrl;
};

const parseContentPaths = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
};

export async function deleteSubject(
  subjectId: string,
): Promise<DeleteSubjectResponse> {
  const supabase = createAdminClient();

  const { data: subject, error: subjectError } = await supabase
    .from("subjects")
    .select("photo_url, content_url")
    .eq("id", subjectId)
    .maybeSingle();

  if (subjectError) {
    throw new Error(subjectError.message);
  }

  const photoPath = resolveStoragePath(
    subject?.photo_url ?? null,
    "subject-images",
  );
  const contentPaths = parseContentPaths(subject?.content_url).map((path) =>
    resolveStoragePath(path, "subject-files"),
  );
  const storageContentPaths = contentPaths.filter(
    (path): path is string => Boolean(path),
  );

  if (photoPath) {
    const { error: storageError } = await supabase.storage
      .from("subject-images")
      .remove([photoPath]);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  if (storageContentPaths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from("subject-files")
      .remove(storageContentPaths);

    if (storageError) {
      throw new Error(storageError.message);
    }
  }

  const { error } = await supabase.from("subjects").delete().eq("id", subjectId);

  if (error) {
    throw new Error(error.message);
  }

  return { id: subjectId };
}
