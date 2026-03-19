import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { ClassroomSubjectAssignments } from "@/types/classrooms";

const SIGNED_URL_TTL_SECONDS = 3600;

type SubjectRow = {
  id: string;
  name: string | null;
  photo_url: string | null;
  topic:
    | {
        name: string | null;
      }
    | {
        name: string | null;
      }[]
    | null;
  teacher:
    | {
        name: string | null;
        photo_url: string | null;
      }
    | {
        name: string | null;
        photo_url: string | null;
      }[]
    | null;
};

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

const toGradeLabel = (grade: number | null) => {
  if (!grade) return "Grade -";
  return `Grade ${grade}`;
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

export async function getClassroomSubjectAssignments(
  classroomId: string,
): Promise<ClassroomSubjectAssignments> {
  const supabase = createAdminClient();

  const { data: classroom, error: classroomError } = await supabase
    .from("class_rooms")
    .select("id, name, grade")
    .eq("id", classroomId)
    .maybeSingle();

  if (classroomError) {
    throw new Error(classroomError.message);
  }

  if (!classroom) {
    throw new Error("Classroom not found.");
  }

  const { data: subjects, error: subjectsError } = await supabase
    .from("subjects")
    .select(
      `
        id,
        name,
        photo_url,
        topic:topics (name),
        teacher:profiles (name, photo_url)
      `,
    )
    .order("created_at", { ascending: false });

  if (subjectsError) {
    throw new Error(subjectsError.message);
  }

  const { data: assignedRows, error: assignedError } = await supabase
    .from("class_subjects")
    .select("subject_id")
    .eq("class_room_id", classroomId);

  if (assignedError) {
    throw new Error(assignedError.message);
  }

  const assignedIds = new Set(
    (assignedRows ?? [])
      .map((row) => row.subject_id)
      .filter((id): id is string => Boolean(id)),
  );

  const subjectRows = (subjects ?? []) as SubjectRow[];
  const subjectImageUrls = await Promise.all(
    subjectRows.map((subject) =>
      resolveImageUrl(supabase, "subject-images", subject.photo_url),
    ),
  );
  const teacherPhotoUrls = await Promise.all(
    subjectRows.map((subject) => {
      const teacher = resolveRelation(subject.teacher);
      return resolveImageUrl(
        supabase,
        "profile-images",
        teacher?.photo_url ?? null,
      );
    }),
  );

  return {
    classroomId: classroom.id,
    classroomName: classroom.name ?? "Untitled Classroom",
    gradeLabel: toGradeLabel(classroom.grade),
    subjects: subjectRows.map((subject, index) => {
      const topic = resolveRelation(subject.topic);
      const teacher = resolveRelation(subject.teacher);
      return {
        id: subject.id,
        name: subject.name ?? "Untitled Subject",
        category: topic?.name ?? "Uncategorized",
        imageUrl: subjectImageUrls[index] ?? null,
        teacherName: teacher?.name ?? "Unassigned",
        teacherPhotoUrl: teacherPhotoUrls[index] ?? null,
        isSelected: assignedIds.has(subject.id),
      };
    }),
  };
}
