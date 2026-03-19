import { createClient } from "@/lib/supabase/client";

type UpdatePasswordResult = {
  message: string;
};

export async function updatePassword(
  password: string,
): Promise<UpdatePasswordResult> {
  const supabase = createClient();

  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();
  if (sessionError) {
    throw sessionError;
  }
  if (!sessionData.session) {
    throw new Error("Reset link is invalid or has expired.");
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    throw error;
  }

  return {
    message: "Password updated successfully.",
  };
}
