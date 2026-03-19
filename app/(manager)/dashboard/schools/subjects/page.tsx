import { headers } from "next/headers";
import { SubjectsClient } from "@/components/subjects/SubjectsClient";
import { hasPermission, parsePermissionsHeader } from "@/lib/auth/permissions/permissions";

export default async function SubjectsPage() {
  const headersList = await headers();
  const permissions = parsePermissionsHeader(
    headersList.get("x-user-permissions"),
  );
  const canView = hasPermission(permissions, "subjects.view");
  const canEdit = hasPermission(permissions, "subjects.edit");
  const canDelete = hasPermission(permissions, "subjects.delete");
  const canCreate = hasPermission(permissions, "subjects.create");

  return (
    <SubjectsClient
      basePath="/dashboard/schools/subjects"
      title="Subject Management"
      description="Manage academic subjects, assign teachers, and organize curriculum across your institution"
      showStats
      showDetails={canView}
      showEdit={canEdit}
      showDelete={canDelete}
      showCreate={canCreate}
    />
  );
}
