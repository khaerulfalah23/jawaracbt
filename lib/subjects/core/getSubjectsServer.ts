import { createClient } from "@/lib/supabase/server";
import type {
  GetSubjectsInput,
  SubjectListItem,
  SubjectTeacherSummary,
  SubjectsSummary,
} from "@/types/subjects";
import type { SupabaseClient } from "@supabase/supabase-js";

const SIGNED_URL_TTL_SECONDS = 3600;

type SubjectRow = {
  id: string;
  name: string | null;
  tagline: string | null;
  about: string | null;
  photo_url: string | null;
  created_at: string | null;
  topic:
    | {
        id: string | null;
        name: string | null;
      }
    | {
        id: string | null;
        name: string | null;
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
  supabase: SupabaseClient,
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

const buildTeacherSummary = (
  teacher: SubjectRow["teacher"],
): {
  summary: SubjectTeacherSummary;
  photoPath: string | null;
} => {
  const resolvedTeacher = resolveRelation(teacher);
  const summary: SubjectTeacherSummary = {
    id: resolvedTeacher?.id ?? null,
    name: resolvedTeacher?.name ?? "Unassigned",
    email: resolvedTeacher?.email ?? "-",
    avatarUrl: null,
  };
  return {
    summary,
    photoPath: resolvedTeacher?.photo_url ?? null,
  };
};

export async function getSubjectsWithClient(
  supabase: SupabaseClient,
  input: GetSubjectsInput = {},
): Promise<SubjectsSummary> {
  const topicId = input.topicId ?? null;
  const teacherId = input.teacherId ?? null;

  let subjectsQuery = supabase
    .from("subjects")
    .select(
      `
        id,
        name,
        tagline,
        about,
        photo_url,
        created_at,
        topic:topics (id, name),
        teacher:profiles (id, name, email, photo_url)
      `,
    )
    .order("created_at", { ascending: false });

  if (topicId) {
    subjectsQuery = subjectsQuery.eq("topic_id", topicId);
  }
  if (teacherId) {
    subjectsQuery = subjectsQuery.eq("teacher_id", teacherId);
  }

  const { data: subjects, error } = await subjectsQuery;

  if (error) {
    throw new Error(error.message);
  }

  let totalQuery = supabase
    .from("subjects")
    .select("id", { count: "exact", head: true });

  if (topicId) {
    totalQuery = totalQuery.eq("topic_id", topicId);
  }
  if (teacherId) {
    totalQuery = totalQuery.eq("teacher_id", teacherId);
  }

  const { count: totalSubjects, error: totalError } = await totalQuery;

  if (totalError) {
    throw new Error(totalError.message);
  }

  let activeQuery = supabase
    .from("subjects")
    .select("id", { count: "exact", head: true })
    .not("teacher_id", "is", null);

  if (topicId) {
    activeQuery = activeQuery.eq("topic_id", topicId);
  }
  if (teacherId) {
    activeQuery = activeQuery.eq("teacher_id", teacherId);
  }

  const { count: activeSubjects, error: activeError } = await activeQuery;

  if (activeError) {
    throw new Error(activeError.message);
  }

  let teacherQuery = supabase
    .from("subjects")
    .select("teacher_id")
    .not("teacher_id", "is", null);

  if (topicId) {
    teacherQuery = teacherQuery.eq("topic_id", topicId);
  }
  if (teacherId) {
    teacherQuery = teacherQuery.eq("teacher_id", teacherId);
  }

  const { data: teacherIds, error: teachersError } = await teacherQuery;

  if (teachersError) {
    throw new Error(teachersError.message);
  }

  const teachersAssigned = new Set(
    (teacherIds ?? []).map((row) => row.teacher_id).filter(Boolean),
  ).size;

  const since = new Date();
  since.setDate(since.getDate() - 30);

  let recentQuery = supabase
    .from("subjects")
    .select("id", { count: "exact", head: true })
    .gte("created_at", since.toISOString());

  if (topicId) {
    recentQuery = recentQuery.eq("topic_id", topicId);
  }
  if (teacherId) {
    recentQuery = recentQuery.eq("teacher_id", teacherId);
  }

  const { count: recentSubjects, error: recentError } = await recentQuery;

  if (recentError) {
    throw new Error(recentError.message);
  }

  const rows = (subjects ?? []) as SubjectRow[];
  const subjectImageUrls = await Promise.all(
    rows.map((subject) =>
      resolveImageUrl(supabase, "subject-images", subject.photo_url),
    ),
  );

  const teacherImageUrls = await Promise.all(
    rows.map((subject) => {
      const { photoPath } = buildTeacherSummary(subject.teacher);
      return resolveImageUrl(supabase, "profile-images", photoPath);
    }),
  );

  const items: SubjectListItem[] = rows.map((subject, index) => {
    const { summary } = buildTeacherSummary(subject.teacher);
    const topic = resolveRelation(subject.topic);
    return {
      id: subject.id,
      name: subject.name ?? "Untitled Subject",
      description: subject.about ?? "",
      category: topic?.name ?? "Uncategorized",
      createdAt: subject.created_at ?? null,
      imageUrl: subjectImageUrls[index] ?? null,
      teacher: {
        ...summary,
        avatarUrl: teacherImageUrls[index] ?? null,
      },
    };
  });

  return {
    subjects: items,
    stats: {
      totalSubjects: totalSubjects ?? 0,
      activeSubjects: activeSubjects ?? 0,
      teachersAssigned,
      recentSubjects: recentSubjects ?? 0,
    },
  };
}

export async function getSubjectsServer(
  input: GetSubjectsInput = {},
): Promise<SubjectsSummary> {
  const supabase = await createClient();
  return getSubjectsWithClient(supabase, input);
}
