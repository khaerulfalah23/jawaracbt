import { createClient } from "@/lib/supabase/server";
import type { TeacherListItem } from "@/types/users/teachers";
import type { SupabaseClient } from "@supabase/supabase-js";

type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  photo_url: string | null;
  subjects: Array<{ count: number }> | null;
};

export async function getTeachersWithClient(
  supabase: SupabaseClient,
): Promise<TeacherListItem[]> {
  const { data: role, error: roleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", "teacher")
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
      "id, name, email, photo_url, subjects(count), user_roles!inner(role_id)",
    )
    .eq("user_roles.role_id", role.id)
    .order("created_at", { ascending: false });

  if (profilesError) {
    throw new Error(profilesError.message);
  }

  const typedProfiles = (profiles ?? []) as ProfileRow[];

  return typedProfiles.map((profile) => {
    let avatarUrl: string | null = null;
    if (profile.photo_url) {
      const { data } = supabase.storage
        .from("profile-images")
        .getPublicUrl(profile.photo_url);
      avatarUrl = data?.publicUrl ?? null;
    }

    const subjectsCount = Number(profile.subjects?.[0]?.count ?? 0);

    return {
      id: profile.id,
      name: profile.name ?? "Unnamed Teacher",
      email: profile.email ?? "",
      subjectsCount,
      certified: true,
      avatarUrl,
    };
  });
}

export async function getTeachersServer(): Promise<TeacherListItem[]> {
  const supabase = await createClient();
  return getTeachersWithClient(supabase);
}
