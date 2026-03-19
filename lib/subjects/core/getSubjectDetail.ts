import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { SubjectDetail } from "@/types/subjects";

const SIGNED_URL_TTL_SECONDS = 3600;

const formatDate = (value?: string | null) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
};

type SubjectDetailRow = {
  id: string;
  name: string | null;
  tagline: string | null;
  about: string | null;
  photo_url: string | null;
  content_url: unknown;
  topic_id: string | null;
  teacher_id: string | null;
  created_at: string | null;
  updated_at: string | null;
  topic:
    | {
        id: string | null;
        name: string | null;
        about: string | null;
        photo_url: string | null;
        created_at: string | null;
      }
    | {
        id: string | null;
        name: string | null;
        about: string | null;
        photo_url: string | null;
        created_at: string | null;
      }[]
    | null;
  teacher:
    | {
        id: string | null;
        name: string | null;
        email: string | null;
        photo_url: string | null;
      }
    | {
        id: string | null;
        name: string | null;
        email: string | null;
        photo_url: string | null;
      }[]
    | null;
};

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

const resolveImageUrl = async (
  supabase: ReturnType<typeof createAdminClient>,
  bucket: string,
  path?: string | null,
) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) return null;
  return data?.signedUrl ?? null;
};

const parseContentPaths = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
};

export async function getSubjectDetail(
  subjectId: string,
): Promise<SubjectDetail> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("subjects")
    .select(
      `
        id,
        name,
        tagline,
        about,
        photo_url,
        content_url,
        topic_id,
        teacher_id,
        created_at,
        updated_at,
        topic:topics (id, name, about, photo_url, created_at),
        teacher:profiles (id, name, email, photo_url)
      `,
    )
    .eq("id", subjectId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error("Subject not found.");
  }

  const row = data as SubjectDetailRow;
  const topic = resolveRelation(row.topic);
  const teacher = resolveRelation(row.teacher);
  const [subjectPhotoUrl, topicPhotoUrl, teacherPhotoUrl] =
    await Promise.all([
      resolveImageUrl(supabase, "subject-images", row.photo_url),
      resolveImageUrl(supabase, "topic-images", topic?.photo_url ?? null),
      resolveImageUrl(supabase, "profile-images", teacher?.photo_url ?? null),
    ]);

  return {
    id: row.id,
    name: row.name ?? "",
    tagline: row.tagline ?? "",
    about: row.about ?? "",
    photoUrl: subjectPhotoUrl,
    contentPaths: parseContentPaths(row.content_url),
    topicId: row.topic_id,
    teacherId: row.teacher_id,
    topic: topic?.id
      ? {
          id: topic.id,
          name: topic.name ?? "Untitled Topic",
          about: topic.about ?? "",
          createdAt: topic.created_at ?? null,
          photoUrl: topicPhotoUrl,
        }
      : null,
    teacher: teacher?.id
      ? {
          id: teacher.id,
          name: teacher.name ?? "Unassigned",
          email: teacher.email ?? "-",
          subjectsCount: 0,
          certified: true,
          avatarUrl: teacherPhotoUrl,
        }
      : null,
    createdAt: formatDate(row.created_at),
    updatedAt: formatDate(row.updated_at),
  };
}
