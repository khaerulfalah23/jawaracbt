"use client";

import { createClient } from "@/lib/supabase/client";
import type { CurrentUserProfile } from "@/types/users/profile";

const SIGNED_URL_TTL_SECONDS = 3600;

const resolveRelation = <T>(value: T | T[] | null | undefined) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

export async function getCurrentUserProfile(): Promise<CurrentUserProfile | null> {
  const supabase = createClient();

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) {
    throw new Error(userError.message);
  }

  const user = userData.user;
  if (!user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, name, email, photo_url")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    throw new Error(profileError.message);
  }

  const { data: roleRows, error: roleError } = await supabase
    .from("user_roles")
    .select("role:roles(name)")
    .eq("user_id", user.id);

  if (roleError) {
    throw new Error(roleError.message);
  }

  const roleEntry = resolveRelation(roleRows ?? null);
  const roleMeta = resolveRelation(roleEntry?.role ?? null);
  const roleName = roleMeta?.name ?? "User";

  const profileName =
    profile?.name ??
    user.user_metadata?.full_name ??
    user.user_metadata?.name ??
    user.email ??
    "User";
  const profileEmail = profile?.email ?? user.email ?? "";

  let avatarUrl: string | null = null;
  const photoPath = profile?.photo_url ?? null;
  if (photoPath) {
    if (photoPath.startsWith("http://") || photoPath.startsWith("https://")) {
      avatarUrl = photoPath;
    } else {
      const { data, error } = await supabase.storage
        .from("profile-images")
        .createSignedUrl(photoPath, SIGNED_URL_TTL_SECONDS);
      if (!error) {
        avatarUrl = data?.signedUrl ?? null;
      }
    }
  }

  return {
    id: profile?.id ?? user.id,
    name: profileName,
    email: profileEmail,
    role: roleName,
    avatarUrl,
  };
}
