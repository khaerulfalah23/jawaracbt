import { headers } from "next/headers";
import { SubjectDetailClient } from "@/components/subjects/detail/SubjectDetailClient";
import {
  hasPermission,
  parsePermissionsHeader,
} from "@/lib/auth/permissions/permissions";

type DetailSubjectPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DetailSubjectPage({
  params,
}: DetailSubjectPageProps) {
  const { id } = await params;
  const headersList = await headers();
  const permissions = parsePermissionsHeader(
    headersList.get("x-user-permissions"),
  );
  const canDelete = hasPermission(permissions, "subjects.delete");

  return (
    <SubjectDetailClient
      subjectId={id}
      basePath="/dashboard/subjects"
      dashboardHref="/dashboard/subjects"
      showDangerZone={canDelete}
    />
  );
}
