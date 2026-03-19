import { headers } from "next/headers";
import { SubjectExamsClient } from "@/components/subject-exams/SubjectExamsClient";
import { hasPermission, parsePermissionsHeader } from "@/lib/auth/permissions/permissions";

type SubjectExamsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function SubjectExamsPage({
  params,
}: SubjectExamsPageProps) {
  const { id } = await params;
  const headersList = await headers();
  const permissions = parsePermissionsHeader(
    headersList.get("x-user-permissions"),
  );
  const canManage = hasPermission(permissions, "exams.manage");

  return (
    <SubjectExamsClient
      subjectId={id}
      canManage={canManage}
      basePath="/dashboard/schools/subjects"
    />
  );
}
