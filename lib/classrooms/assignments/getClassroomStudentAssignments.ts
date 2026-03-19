import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { ClassroomStudentAssignments } from "@/types/classrooms";

const SIGNED_URL_TTL_SECONDS = 3600;

type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  photo_url: string | null;
};

type StudentLinkRow = {
  student_id: string | null;
};

const toGradeLabel = (grade: number | null) => {
  if (!grade) return "Grade -";
  return `Grade ${grade}`;
};

const resolveImageUrl = async (
  supabase: ReturnType<typeof createAdminClient>,
  path?: string | null,
) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from("profile-images")
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) return null;
  return data?.signedUrl ?? null;
};

export async function getClassroomStudentAssignments(
  classroomId: string,
): Promise<ClassroomStudentAssignments> {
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

  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", "student")
    .maybeSingle();

  if (roleError) {
    throw new Error(roleError.message);
  }

  if (!role?.id) {
    return {
      classroomId: classroom.id,
      classroomName: classroom.name ?? "Untitled Classroom",
      gradeLabel: toGradeLabel(classroom.grade),
      students: [],
    };
  }

  const { data: userRoles, error: userRolesError } = await supabase
    .from("user_roles")
    .select("user_id")
    .eq("role_id", role.id);

  if (userRolesError) {
    throw new Error(userRolesError.message);
  }

  const userIds = userRoles
    ?.map((item) => item.user_id)
    .filter((id): id is string => Boolean(id)) ?? [];

  if (userIds.length === 0) {
    return {
      classroomId: classroom.id,
      classroomName: classroom.name ?? "Untitled Classroom",
      gradeLabel: toGradeLabel(classroom.grade),
      students: [],
    };
  }

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select("id, name, email, photo_url")
    .in("id", userIds)
    .order("name", { ascending: true });

  if (profilesError) {
    throw new Error(profilesError.message);
  }

  const { data: assignedRows, error: assignedError } = await supabase
    .from("class_students")
    .select("student_id")
    .eq("class_room_id", classroomId);

  if (assignedError) {
    throw new Error(assignedError.message);
  }

  const assignedIds = new Set(
    (assignedRows ?? [])
      .map((row) => (row as StudentLinkRow).student_id)
      .filter((id): id is string => Boolean(id)),
  );

  const profileRows = (profiles ?? []) as ProfileRow[];
  const avatarUrls = await Promise.all(
    profileRows.map((profile) => resolveImageUrl(supabase, profile.photo_url)),
  );

  return {
    classroomId: classroom.id,
    classroomName: classroom.name ?? "Untitled Classroom",
    gradeLabel: toGradeLabel(classroom.grade),
    students: profileRows.map((profile, index) => ({
      id: profile.id,
      name: profile.name ?? "Unnamed Student",
      email: profile.email ?? "",
      photoUrl: avatarUrls[index] ?? null,
      isSelected: assignedIds.has(profile.id),
    })),
  };
}
