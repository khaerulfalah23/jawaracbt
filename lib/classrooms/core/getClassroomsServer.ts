import { createClient } from "@/lib/supabase/server";
import type {
  ClassroomListItem,
  ClassroomsSummary,
  GetClassroomsInput,
} from "@/types/classrooms";
import type { SupabaseClient } from "@supabase/supabase-js";

const SIGNED_URL_TTL_SECONDS = 3600;
const ID_CHUNK_SIZE = 500;

type ClassroomRow = {
  id: string;
  name: string | null;
  grade: number | null;
  photo_url: string | null;
  created_at: string | null;
};

type ClassroomLinkRow = {
  class_room_id: string | null;
};

const chunkIds = (ids: string[], size: number) => {
  const chunks: string[][] = [];
  for (let i = 0; i < ids.length; i += size) {
    chunks.push(ids.slice(i, i + size));
  }
  return chunks;
};

const fetchByIds = async <T>(
  supabase: SupabaseClient,
  table: string,
  select: string,
  column: string,
  ids: string[],
): Promise<T[]> => {
  const results: T[] = [];
  for (const chunk of chunkIds(ids, ID_CHUNK_SIZE)) {
    const { data, error } = await supabase.from(table).select(select).in(column, chunk);
    if (error) {
      throw new Error(error.message);
    }
    results.push(...((data as T[] | null) ?? []));
  }
  return results;
};

const resolveImageUrl = async (
  supabase: SupabaseClient,
  path?: string | null,
) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from("classroom-images")
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) return null;
  return data?.signedUrl ?? null;
};

const toGradeLabel = (grade: number | null) => {
  if (!grade) return "Grade -";
  return `Grade ${grade}`;
};

const buildCountMap = (rows: ClassroomLinkRow[]) => {
  return rows.reduce<Record<string, number>>((acc, row) => {
    if (!row.class_room_id) return acc;
    acc[row.class_room_id] = (acc[row.class_room_id] ?? 0) + 1;
    return acc;
  }, {});
};

export async function getClassroomsWithClient(
  supabase: SupabaseClient,
  input: GetClassroomsInput = {},
): Promise<ClassroomsSummary> {
  const studentId = input.studentId ?? null;
  const teacherId = input.teacherId ?? null;

  const emptySummary: ClassroomsSummary = {
    classrooms: [],
    stats: {
      totalClassrooms: 0,
      activeClassrooms: 0,
      totalStudents: 0,
      recentClassrooms: 0,
    },
  };

  let filterClassroomIds: string[] | null = null;

  if (studentId) {
    const { data: classLinks, error: classLinksError } = await supabase
      .from("class_students")
      .select("class_room_id")
      .eq("student_id", studentId);

    if (classLinksError) {
      throw new Error(classLinksError.message);
    }

    const rawIds = (classLinks ?? [])
      .map((row) => (row as ClassroomLinkRow).class_room_id)
      .filter((id): id is string => Boolean(id));
    filterClassroomIds = Array.from(new Set(rawIds));

    if (filterClassroomIds.length === 0) {
      return emptySummary;
    }
  } else if (teacherId) {
    const { data: subjectRows, error: subjectError } = await supabase
      .from("subjects")
      .select("id")
      .eq("teacher_id", teacherId);

    if (subjectError) {
      throw new Error(subjectError.message);
    }

    const subjectIds = (subjectRows ?? [])
      .map((row) => (row as { id: string | null }).id)
      .filter((id): id is string => Boolean(id));

    if (subjectIds.length === 0) {
      return emptySummary;
    }

    const classLinks = await fetchByIds<ClassroomLinkRow>(
      supabase,
      "class_subjects",
      "class_room_id",
      "subject_id",
      subjectIds,
    );

    const rawIds = classLinks
      .map((row) => row.class_room_id)
      .filter((id): id is string => Boolean(id));
    filterClassroomIds = Array.from(new Set(rawIds));

    if (filterClassroomIds.length === 0) {
      return emptySummary;
    }
  }

  let classrooms: ClassroomRow[] = [];

  if (filterClassroomIds) {
    classrooms = await fetchByIds<ClassroomRow>(
      supabase,
      "class_rooms",
      "id, name, grade, photo_url, created_at",
      "id",
      filterClassroomIds,
    );
  } else {
    const { data, error } = await supabase
      .from("class_rooms")
      .select("id, name, grade, photo_url, created_at")
      .order("created_at", { ascending: false });

    if (error) {
      throw new Error(error.message);
    }

    classrooms = (data ?? []) as ClassroomRow[];
  }

  const subjectLinks = filterClassroomIds
    ? await fetchByIds<ClassroomLinkRow>(
        supabase,
        "class_subjects",
        "class_room_id",
        "class_room_id",
        filterClassroomIds,
      )
    : await (async () => {
        const { data, error } = await supabase
          .from("class_subjects")
          .select("class_room_id");
        if (error) {
          throw new Error(error.message);
        }
        return (data ?? []) as ClassroomLinkRow[];
      })();

  const studentLinks = filterClassroomIds
    ? await fetchByIds<ClassroomLinkRow>(
        supabase,
        "class_students",
        "class_room_id",
        "class_room_id",
        filterClassroomIds,
      )
    : await (async () => {
        const { data, error } = await supabase
          .from("class_students")
          .select("class_room_id");
        if (error) {
          throw new Error(error.message);
        }
        return (data ?? []) as ClassroomLinkRow[];
      })();

  const subjectCounts = buildCountMap(subjectLinks ?? []);
  const studentCounts = buildCountMap(studentLinks ?? []);
  const uniqueActive = new Set(
    (studentLinks ?? [])
      .map((row) => row.class_room_id)
      .filter(Boolean),
  );

  const sortedClassrooms = [...classrooms].sort((a, b) => {
    const aDate = a.created_at ? new Date(a.created_at).getTime() : 0;
    const bDate = b.created_at ? new Date(b.created_at).getTime() : 0;
    return bDate - aDate;
  });

  const imageUrls = await Promise.all(
    sortedClassrooms.map((classroom) =>
      resolveImageUrl(supabase, classroom.photo_url),
    ),
  );

  const items: ClassroomListItem[] = sortedClassrooms.map(
    (classroom, index) => {
      const subjectsCount = subjectCounts[classroom.id] ?? 0;
      const studentsCount = studentCounts[classroom.id] ?? 0;
      const gradeLabel = toGradeLabel(classroom.grade);

      return {
        id: classroom.id,
        name: classroom.name ?? "Untitled Classroom",
        grade: gradeLabel,
        gradeValue: classroom.grade ?? null,
        subjectsCount,
        studentsCount,
        imageUrl: imageUrls[index] ?? null,
        createdAt: classroom.created_at ?? null,
      };
    },
  );

  const since = new Date();
  since.setDate(since.getDate() - 30);
  const recentClassrooms = items.filter((classroom) => {
    if (!classroom.createdAt) return false;
    return new Date(classroom.createdAt) >= since;
  }).length;

  return {
    classrooms: items,
    stats: {
      totalClassrooms: filterClassroomIds
        ? filterClassroomIds.length
        : items.length,
      activeClassrooms: uniqueActive.size,
      totalStudents: (studentLinks ?? []).length,
      recentClassrooms,
    },
  };
}

export async function getClassroomsServer(
  input: GetClassroomsInput = {},
): Promise<ClassroomsSummary> {
  const supabase = await createClient();
  return getClassroomsWithClient(supabase, input);
}
