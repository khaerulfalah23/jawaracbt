import { headers } from "next/headers";
import { SubjectExamDetailClient } from "@/components/subject-exams/detail/SubjectExamDetailClient";
import { hasPermission, parsePermissionsHeader } from "@/lib/auth/permissions/permissions";

type SubjectExamDetailPageProps = {
  params: Promise<{
    id: string;
    examId: string;
  }>;
};

export default async function SubjectExamDetailPage({
  params,
}: SubjectExamDetailPageProps) {
  const { id, examId } = await params;
  const headersList = await headers();
  const permissions = parsePermissionsHeader(
    headersList.get("x-user-permissions"),
  );
  const canManage = hasPermission(permissions, "exams.manage");

  return (
    <SubjectExamDetailClient
      subjectId={id}
      examId={examId}
      basePath="/dashboard/schools/subjects"
      canManage={canManage}
    />
  );
}
