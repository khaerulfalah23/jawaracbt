import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { ClassroomsClient } from "@/components/classrooms/list/ClassroomsClient";
import {
  hasPermission,
  parsePermissionsHeader,
} from "@/lib/auth/permissions/permissions";

const toRole = (value: string | null) => {
  if (!value) return undefined;
  const normalized = value.toLowerCase();
  if (normalized.includes("teacher")) return "teacher";
  if (normalized.includes("student")) return "student";
  if (normalized.includes("manager")) return "manager";
  return undefined;
};

export default async function ClassroomsPage() {
  const headersList = await headers();
  const permissions = parsePermissionsHeader(
    headersList.get("x-user-permissions"),
  );
  const role = toRole(headersList.get("x-user-role"));
  const canManage = hasPermission(permissions, "classrooms.manage");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isStudent = role === "student";
  const isTeacher = role === "teacher";
  const description = isStudent
    ? "View the classrooms you are enrolled in and track your academic progress"
    : "View and manage the classrooms where you teach your assigned subjects";

  return (
    <ClassroomsClient
      title="My Classrooms"
      description={description}
      showStats={false}
      showCreate={role === "manager" && canManage}
      showDelete={!isStudent && canManage}
      manageVariant="view"
      basePath="/dashboard/classrooms"
      studentId={isStudent ? (user?.id ?? undefined) : undefined}
      teacherId={isTeacher ? (user?.id ?? undefined) : undefined}
    />
  );
}
