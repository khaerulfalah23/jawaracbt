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
    const canViewTeachers = normalized.includes("users.teachers.view");

    if (!canViewTeachers) {
      return NextResponse.json(
        { error: "Forbidden request." },
        { status: 403 },
      );
    }

    const admin = createAdminClient();
    const { data: role, error: roleError } = await admin
      .from("roles")
      .select("id")
      .eq("name", "teacher")
      .maybeSingle();

    if (roleError) {
      return NextResponse.json({ error: roleError.message }, { status: 500 });
    }

    const roleId = role?.id;
    if (!roleId) {
      return NextResponse.json({
        data: {
          totalTeachers: 0,
          activeTeachers: 0,
          subjectsCovered: 0,
          recentTeachers: 0,
        },
      });
    }

    const since = new Date();
    since.setDate(since.getDate() - 30);

    const {
      count: totalTeachers,
      error: totalError,
    } = await admin
      .from("user_roles")
      .select("user_id", { count: "exact", head: true })
      .eq("role_id", roleId);

    if (totalError) {
      return NextResponse.json({ error: totalError.message }, { status: 500 });
    }

    const { data: activeTeacherRows, error: activeError } = await admin
      .from("subjects")
      .select("teacher_id")
      .not("teacher_id", "is", null);

    if (activeError) {
      return NextResponse.json({ error: activeError.message }, { status: 500 });
    }

    const { count: subjectsCovered, error: subjectsError } = await admin
      .from("subjects")
      .select("id", { count: "exact", head: true })
      .not("teacher_id", "is", null);

    if (subjectsError) {
      return NextResponse.json(
        { error: subjectsError.message },
        { status: 500 },
      );
    }

    const { data: recentTeachers, error: recentError } = await admin
      .from("profiles")
      .select("id, user_roles!inner(role_id)")
      .eq("user_roles.role_id", roleId)
      .gte("created_at", since.toISOString());

    if (recentError) {
      return NextResponse.json({ error: recentError.message }, { status: 500 });
    }

    const activeTeachers = new Set(
      (activeTeacherRows ?? [])
        .map((row) => row.teacher_id)
        .filter((id): id is string => Boolean(id)),
    ).size;

    return NextResponse.json({
      data: {
        totalTeachers: totalTeachers ?? 0,
        activeTeachers,
        subjectsCovered: subjectsCovered ?? 0,
        recentTeachers: recentTeachers?.length ?? 0,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch teacher stats.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
