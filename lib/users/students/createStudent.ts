import "server-only";

import { createAdminClient } from "@/lib/supabase/admin";
import type { CreateStudentPayload } from "@/types/users/students";

type CreateStudentResponse = {
  id: string;
};

export async function createStudent(
  payload: CreateStudentPayload,
): Promise<CreateStudentResponse> {
  const supabase = createAdminClient();

  const { data: authData, error: authError } =
    await supabase.auth.admin.createUser({
      email: payload.email,
      password: payload.password,
      email_confirm: true,
      user_metadata: {
        name: payload.name,
        gender: payload.gender,
      },
    });

  if (authError || !authData?.user) {
    throw new Error(authError?.message ?? "Failed to create user.");
  }

  const userId = authData.user.id;

  try {
    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      name: payload.name,
      email: payload.email,
      gender: payload.gender,
      photo_url: payload.photoPath ?? null,
    });

    if (profileError) {
      throw new Error(profileError.message);
    }

    const { data: roleData, error: roleError } = await supabase
      .from("roles")
      .select("id")
      .eq("name", "student")
      .maybeSingle();

    if (roleError) {
      throw new Error(roleError.message);
    }

    let roleId = roleData?.id;

    if (!roleId) {
      const { data: createdRole, error: createRoleError } = await supabase
        .from("roles")
        .insert({
          name: "student",
          description: "Student role",
        })
        .select("id")
        .single();

      if (createRoleError || !createdRole) {
        throw new Error(createRoleError?.message ?? "Failed to create role.");
      }

      roleId = createdRole.id;
    }

    const { error: userRoleError } = await supabase.from("user_roles").insert({
      user_id: userId,
      role_id: roleId,
    });

    if (userRoleError) {
      throw new Error(userRoleError.message);
    }

    return { id: userId };
  } catch (error) {
    await supabase.auth.admin.deleteUser(userId);
    throw error;
  }
}
