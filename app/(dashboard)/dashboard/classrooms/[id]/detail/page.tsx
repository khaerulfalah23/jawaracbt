import { headers } from "next/headers";
import { ClassroomDetailClient } from "@/components/classrooms/detail/ClassroomDetailClient";

type DetailClassroomPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const toRole = (value: string | null) => {
  if (!value) return undefined;
  const normalized = value.toLowerCase();
  if (normalized.includes("teacher")) return "teacher";
  if (normalized.includes("student")) return "student";
  if (normalized.includes("manager")) return "manager";
  return undefined;
};

export default async function DetailClassroomPage({
  params,
}: DetailClassroomPageProps) {
  const { id } = await params;
  const headersList = await headers();
  const role = toRole(headersList.get("x-user-role"));
  const isStudent = role === "student";
  const isTeacher = role === "teacher";
  const subjectExamsBasePath = isStudent
    ? `/dashboard/classrooms/${id}/subjects`
    : "/dashboard/subjects";

  return (
    <ClassroomDetailClient
      classroomId={id}
      basePath="/dashboard/classrooms"
      showStats={true}
      showEdit={!isStudent && !isTeacher}
      showActions={!isStudent && !isTeacher}
      subjectActionVariant={isStudent ? "download" : "unassign"}
      subjectEditBasePath="/dashboard/subjects"
      subjectExamsBasePath={subjectExamsBasePath}
      manageExamsEnabled={true}
      manageExamsLabel={isStudent ? "View Exams" : "Manage Exams"}
    />
  );
}
