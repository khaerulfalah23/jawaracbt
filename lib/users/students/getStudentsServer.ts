import { createClient } from "@/lib/supabase/server";
import type { StudentListItem } from "@/types/users/students";
import type { SupabaseClient } from "@supabase/supabase-js";

type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  photo_url: string | null;
  class_students:
    | Array<{
        class_room:
          | { name: string | null; grade: number | null }
          | { name: string | null; grade: number | null }[]
          | null;
      }>
    | null;
};

const resolveRelation = <T>(value: T | T[] | null | undefined) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

export async function getStudentsWithClient(
  supabase: SupabaseClient,
): Promise<StudentListItem[]> {
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", "student")
    .maybeSingle();

  if (roleError) {
    throw new Error(roleError.message);
  }

  if (!role?.id) {
    return [];
  }

  const { data: profiles, error: profilesError } = await supabase
    .from("profiles")
    .select(
      "id, name, email, photo_url, class_students(class_room:class_rooms(name, grade)), user_roles!inner(role_id)",
    )
    .eq("user_roles.role_id", role.id)
    .order("created_at", { ascending: false });

  if (profilesError) {
    throw new Error(profilesError.message);
  }

  const typedProfiles = (profiles ?? []) as ProfileRow[];

  return typedProfiles.map((profile) => {
    const classEntry = profile.class_students?.[0];
    const classroom = resolveRelation(classEntry?.class_room ?? null);
    const program = classroom?.name ?? "Unassigned";
    const gradeValue = classroom?.grade;
    const grade = typeof gradeValue === "number" ? `Grade ${gradeValue}` : "-";

    let avatarUrl: string | null = null;
    if (profile.photo_url) {
      const { data } = supabase.storage
        .from("profile-images")
        .getPublicUrl(profile.photo_url);
      avatarUrl = data?.publicUrl ?? null;
    }

    return {
      id: profile.id,
      name: profile.name ?? "Unnamed Student",
      email: profile.email ?? "",
      program,
      grade,
      avatarUrl,
    };
  });
}

export async function getStudentsServer(): Promise<StudentListItem[]> {
  const supabase = await createClient();
  return getStudentsWithClient(supabase);
}
