import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { StudentDetailResult } from "@/types/users/students";

const SIGNED_URL_TTL_SECONDS = 3600;

const formatDate = (value?: string | null) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toISOString().split("T")[0];
};

const normalizeGender = (value?: string | null) => {
  if (!value) return "Not set";
  const normalized = value.toLowerCase();
  if (normalized === "male") return "Male";
  if (normalized === "female") return "Female";
  return value;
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

export async function getStudentDetail(
  studentId: string,
): Promise<StudentDetailResult> {
  const supabase = createAdminClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, name, email, gender, photo_url, created_at, updated_at")
    .eq("id", studentId)
    .single();

  if (profileError || !profile) {
    throw new Error(profileError?.message ?? "Student not found.");
  }

  const { data: classAssignments, error: classAssignmentsError } =
    await supabase
      .from("class_students")
      .select("class_room_id, class_room:class_rooms (id, name, grade, photo_url)")
      .eq("student_id", studentId);

  if (classAssignmentsError) {
    throw new Error(classAssignmentsError.message);
  }

  const classRoomIds = Array.from(
    new Set(
      (classAssignments ?? [])
        .map((item) => item.class_room_id)
        .filter(Boolean),
    ),
  );

  const rawClassroom = classAssignments?.[0]?.class_room ?? null;
  const assignedClassroom = Array.isArray(rawClassroom)
    ? rawClassroom[0] ?? null
    : rawClassroom;
  const assignedClassroomId = assignedClassroom?.id ?? null;

  const { count: totalStudents, error: totalStudentsError } =
    assignedClassroomId
      ? await supabase
          .from("class_students")
          .select("student_id", { count: "exact", head: true })
          .eq("class_room_id", assignedClassroomId)
      : { count: 0, error: null };

  if (totalStudentsError) {
    throw new Error(totalStudentsError.message);
  }

  const { data: classSubjects, error: classSubjectsError } = classRoomIds.length
    ? await supabase
        .from("class_subjects")
        .select("subject_id")
        .in("class_room_id", classRoomIds)
    : { data: [], error: null };

  if (classSubjectsError) {
    throw new Error(classSubjectsError.message);
  }

  const subjectIds = Array.from(
    new Set(
      (classSubjects ?? [])
        .map((item) => item.subject_id)
        .filter(Boolean),
    ),
  );

  const { count: completedExams, error: examsError } = await supabase
    .from("exam_attempts")
    .select("id", { count: "exact", head: true })
    .eq("student_id", studentId)
    .eq("is_completed", true);

  if (examsError) {
    throw new Error(examsError.message);
  }

  const { data: answers, error: answersError } = await supabase
    .from("question_answers")
    .select("points_earned")
    .eq("student_id", studentId);

  if (answersError) {
    throw new Error(answersError.message);
  }

  const scores = (answers ?? [])
    .map((answer) => answer.points_earned)
    .filter((value): value is number => typeof value === "number");
  const averageGrade =
    scores.length > 0
      ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length)
      : 0;

  const photoUrl = await resolveImageUrl(
    supabase,
    "profile-images",
    profile.photo_url,
  );
  const classroomImageUrl = assignedClassroom
    ? await resolveImageUrl(
        supabase,
        "classroom-images",
        assignedClassroom.photo_url,
      )
    : null;

  const enrollmentStatus =
    classRoomIds.length > 0 ? "active" : "inactive";

  return {
    info: {
      id: profile.id,
      fullName: profile.name ?? "Unnamed Student",
      email: profile.email ?? "",
      userId: profile.id,
      gender: normalizeGender(profile.gender),
      enrollmentStatus,
      gpa: averageGrade > 0 ? `${averageGrade} / 100` : "Not set",
      enrollmentDate: formatDate(profile.created_at),
      updatedAt: formatDate(profile.updated_at),
      photoUrl,
    },
    stats: {
      enrolledClasses: classRoomIds.length,
      subjectsEnrolled: subjectIds.length,
      completedExams: completedExams ?? 0,
      averageGrade,
    },
    classroom: assignedClassroom
      ? {
          id: assignedClassroom.id,
          name: assignedClassroom.name ?? "Unnamed Class",
          totalStudents: totalStudents ?? 0,
          imageUrl: classroomImageUrl,
        }
      : null,
  };
}
