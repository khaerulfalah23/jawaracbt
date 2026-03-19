import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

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
    const { data: role, error: roleError } = await admin
      .from("roles")
      .select("id")
      .eq("name", "student")
      .maybeSingle();

    if (roleError) {
      return NextResponse.json({ error: roleError.message }, { status: 500 });
    }

    const roleId = role?.id;
    if (!roleId) {
      return NextResponse.json({
        data: {
          totalStudents: 0,
          activeStudents: 0,
          classesEnrolled: 0,
        },
      });
    }

    const [{ count: totalStudents }, { count: activeStudents }, { count: classesEnrolled }] =
      await Promise.all([
        admin
          .from("user_roles")
          .select("user_id", { count: "exact", head: true })
          .eq("role_id", roleId),
        admin
          .from("class_students")
          .select("id", { count: "exact", head: true }),
        admin.from("class_rooms").select("id", { count: "exact", head: true }),
      ]);

    return NextResponse.json({
      data: {
        totalStudents: totalStudents ?? 0,
        activeStudents: activeStudents ?? 0,
        classesEnrolled: classesEnrolled ?? 0,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch student stats.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
