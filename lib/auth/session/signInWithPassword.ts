import { createClient } from "@/lib/supabase/client";
import type { LoginCredentials } from "@/types/auth";

export async function signInWithPassword({
  email,
  password,
}: LoginCredentials) {
  const supabase = createClient();
  return supabase.auth.signInWithPassword({ email, password });
}
