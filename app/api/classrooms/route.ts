import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getClassroomsWithClient } from "@/lib/classrooms/core/getClassroomsServer";

type PermissionRow = {
  permission_name: string | null;
};

type RoleRow = {
  role: { name: string | null } | { name: string | null }[] | null;
};

const resolveRelation = <T>(value: T | T[] | null) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

export async function GET(request: Request) {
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
    const canViewClassrooms = normalized.includes("classrooms.view");

    if (!canViewClassrooms) {
      return NextResponse.json(
        { error: "Forbidden request." },
        { status: 403 },
      );
    }

    const { data: roleRows, error: rolesError } = await supabase
      .from("user_roles")
      .select("role:roles(name)")
      .eq("user_id", user.id);

    if (rolesError) {
      return NextResponse.json(
        { error: rolesError.message },
        { status: 500 },
      );
    }

    const roleNames =
      (roleRows as RoleRow[] | null)
        ?.map((row) => resolveRelation(row.role)?.name)
        .filter((name): name is string => Boolean(name)) ?? [];
    const isManager = roleNames.includes("manager");
    const isTeacher = roleNames.includes("teacher");
    const isStudent = roleNames.includes("student");

    const { searchParams } = new URL(request.url);
    const studentIdParam = searchParams.get("studentId") ?? undefined;
    const teacherIdParam = searchParams.get("teacherId") ?? undefined;

    let studentId = studentIdParam;
    let teacherId = teacherIdParam;

    if (!isManager) {
      if (isTeacher) {
        if (teacherIdParam && teacherIdParam !== user.id) {
          return NextResponse.json(
            { error: "Forbidden request." },
            { status: 403 },
          );
        }
        teacherId = user.id;
        studentId = undefined;
      } else if (isStudent) {
        if (studentIdParam && studentIdParam !== user.id) {
          return NextResponse.json(
            { error: "Forbidden request." },
            { status: 403 },
          );
        }
        studentId = user.id;
        teacherId = undefined;
      }
    }

    const admin = createAdminClient();
    const data = await getClassroomsWithClient(admin, {
      studentId,
      teacherId,
    });

    return NextResponse.json({ data });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to fetch classrooms.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
