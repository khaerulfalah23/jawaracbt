import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type {
  ClassroomDetail,
  ClassroomDetailStudent,
  ClassroomDetailSubject,
  ClassroomLessonFile,
} from "@/types/classrooms";

const SIGNED_URL_TTL_SECONDS = 3600;

type ClassroomRow = {
  id: string;
  name: string | null;
  grade: number | null;
  photo_url: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type SubjectLinkRow = {
  subject:
    | {
        id: string | null;
        name: string | null;
        photo_url: string | null;
        content_url?: unknown;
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
      }
    | {
        id: string | null;
        name: string | null;
        photo_url: string | null;
        content_url?: unknown;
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
      }[]
    | null;
};

type StudentLinkRow = {
  student_id: string | null;
  has_passed: boolean | null;
  rapport: string | null;
  student:
    | {
        id: string | null;
        name: string | null;
        photo_url: string | null;
      }
    | {
        id: string | null;
        name: string | null;
        photo_url: string | null;
      }[]
    | null;
};

type ExamRow = {
  subject_id: string | null;
};

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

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

const parseContentPaths = (value: unknown): string[] => {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
};

const toLessonName = (path: string) => {
  const rawName = decodeURIComponent(path.split("/").pop() ?? "");
  return rawName || "Lesson file";
};

const toReportInfo = (path?: string | null, url?: string | null) => {
  if (!path) return undefined;
  const fileName = decodeURIComponent(path.split("/").pop() ?? "report.pdf");
  return {
    name: fileName,
    size: "PDF file",
    path,
    url: url ?? null,
  };
};

const buildExamCountMap = (rows: ExamRow[]) => {
  return rows.reduce<Record<string, number>>((acc, row) => {
    if (!row.subject_id) return acc;
    acc[row.subject_id] = (acc[row.subject_id] ?? 0) + 1;
    return acc;
  }, {});
};

export async function getClassroomDetail(
  classroomId: string,
): Promise<ClassroomDetail> {
  const supabase = createAdminClient();

  const { data: classroom, error: classroomError } = await supabase
    .from("class_rooms")
    .select("id, name, grade, photo_url, created_at, updated_at")
    .eq("id", classroomId)
    .maybeSingle();

  if (classroomError) {
    throw new Error(classroomError.message);
  }

  if (!classroom) {
    throw new Error("Classroom not found.");
  }

  const { data: subjectLinks, error: subjectError } = await supabase
    .from("class_subjects")
    .select(
      `
        subject:subjects (
          id,
          name,
          photo_url,
          content_url,
          topic:topics (name),
          teacher:profiles (name, photo_url)
        )
      `,
    )
    .eq("class_room_id", classroomId);

  if (subjectError) {
    throw new Error(subjectError.message);
  }

  const resolvedSubjects = (subjectLinks ?? [])
    .map((link) => resolveRelation((link as SubjectLinkRow).subject))
    .filter(Boolean);
  const subjectIds = resolvedSubjects
    .map((subject) => subject?.id)
    .filter((id): id is string => Boolean(id));

  const { data: examRows, error: examError } = subjectIds.length
    ? await supabase
        .from("subject_exams")
        .select("subject_id")
        .in("subject_id", subjectIds)
    : { data: [], error: null };

  if (examError) {
    throw new Error(examError.message);
  }

  const examCounts = buildExamCountMap((examRows ?? []) as ExamRow[]);

  const { data: studentLinks, error: studentError } = await supabase
    .from("class_students")
    .select(
      `
        student_id,
        has_passed,
        rapport,
        student:profiles (id, name, photo_url)
      `,
    )
    .eq("class_room_id", classroomId);

  if (studentError) {
    throw new Error(studentError.message);
  }

  const classroomRow = classroom as ClassroomRow;
  const classroomPhotoUrl = await resolveImageUrl(
    supabase,
    "classroom-images",
    classroomRow.photo_url,
  );

  const subjectImageUrls = await Promise.all(
    resolvedSubjects.map((subject) =>
      resolveImageUrl(supabase, "subject-images", subject?.photo_url ?? null),
    ),
  );

  const subjectLessonFiles: ClassroomLessonFile[][] = await Promise.all(
    resolvedSubjects.map(async (subject) => {
      const paths = parseContentPaths(subject?.content_url);
      if (paths.length === 0) return [];
      const urls = await Promise.all(
        paths.map((path) => resolveImageUrl(supabase, "subject-files", path)),
      );
      return paths
        .map((path, index) => ({
          name: toLessonName(path),
          path,
          url: urls[index] ?? "",
        }))
        .filter((file) => Boolean(file.url));
    }),
  );

  const teacherPhotoUrls = await Promise.all(
    resolvedSubjects.map((subject) => {
      const teacher = resolveRelation(subject?.teacher ?? null);
      return resolveImageUrl(
        supabase,
        "profile-images",
        teacher?.photo_url ?? null,
      );
    }),
  );

  const subjects: ClassroomDetailSubject[] = resolvedSubjects.map(
    (subject, index) => {
      const topic = resolveRelation(subject?.topic ?? null);
      const teacher = resolveRelation(subject?.teacher ?? null);
      const subjectId = subject?.id ?? "";
      return {
        id: subjectId,
        name: subject?.name ?? "Untitled Subject",
        category: topic?.name ?? "Uncategorized",
        imageUrl: subjectImageUrls[index] ?? null,
        examsCount: examCounts[subjectId] ?? 0,
        teacherName: teacher?.name ?? "Unassigned",
        teacherPhotoUrl: teacherPhotoUrls[index] ?? null,
        lessonFiles: subjectLessonFiles[index] ?? [],
      };
    },
  );

  const resolvedStudents = (studentLinks ?? [])
    .map((link) => ({
      link,
      student: resolveRelation((link as StudentLinkRow).student),
    }))
    .filter((entry) => entry.student?.id);

  const studentPhotoUrls = await Promise.all(
    resolvedStudents.map((entry) =>
      resolveImageUrl(
        supabase,
        "profile-images",
        entry.student?.photo_url ?? null,
      ),
    ),
  );
  const reportUrls = await Promise.all(
    resolvedStudents.map((entry) =>
      resolveImageUrl(supabase, "report-files", entry.link.rapport ?? null),
    ),
  );

  const students: ClassroomDetailStudent[] = resolvedStudents.map(
    (entry, index) => ({
      id: entry.student?.id ?? entry.link.student_id ?? `${index}`,
      name: entry.student?.name ?? "Unnamed Student",
      photoUrl: studentPhotoUrls[index] ?? null,
      status: entry.link.has_passed ? "passed" : "in-progress",
      isActive: true,
      report: toReportInfo(entry.link.rapport ?? null, reportUrls[index] ?? null),
    }),
  );

  const totalStudents = students.length;
  const passedCount = students.filter((student) => student.status === "passed")
    .length;
  const passRate = totalStudents
    ? `${Math.round((passedCount / totalStudents) * 100)}%`
    : "0%";

  return {
    id: classroomRow.id,
    name: classroomRow.name ?? "Untitled Classroom",
    grade: classroomRow.grade,
    gradeLabel: toGradeLabel(classroomRow.grade),
    photoUrl: classroomPhotoUrl,
    createdAt: formatDate(classroomRow.created_at),
    updatedAt: formatDate(classroomRow.updated_at),
    stats: {
      totalSubjects: subjects.length,
      enrolledStudents: totalStudents,
      passRate,
    },
    subjects,
    students,
  };
}
