import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStudentsWithClient } from "@/lib/users/students/getStudentsServer";

type PermissionRow = {
  permission_name: string | null;
};

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      return NextResponse.json(
        { error: "Unauthorized request." },
        { status: 401 },
      );
    }

    const { data: permissions, error: permissionsError } = await supabase.rpc(
      "get_user_permissions",
    );

    if (permissionsError) {
      return NextResponse.json(
        { error: permissionsError.message },
        { status: 500 },
      );
    }

    const normalized =
      (permissions as PermissionRow[] | null)
        ?.map((row) => row.permission_name)
        .filter((permission): permission is string => Boolean(permission)) ?? [];
    const canViewStudents = normalized.includes("users.students.view");

    if (!canViewStudents) {
      return NextResponse.json(
        { error: "Forbidden request." },
        { status: 403 },
      );
    }

    const admin = createAdminClient();
    const students = await getStudentsWithClient(admin);
    return NextResponse.json({ data: students });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch students.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
