import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { SubjectsClient } from "@/components/subjects/SubjectsClient";
import {
  hasPermission,
  parsePermissionsHeader,
} from "@/lib/auth/permissions/permissions";

export default async function SubjectsPage() {
  const headersList = await headers();
  const permissions = parsePermissionsHeader(
    headersList.get("x-user-permissions"),
  );
  const canView = hasPermission(permissions, "subjects.view");
  const canEdit = hasPermission(permissions, "subjects.edit");
  const canDelete = hasPermission(permissions, "subjects.delete");
  const canCreate = hasPermission(permissions, "subjects.create");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <SubjectsClient
      basePath="/dashboard/subjects"
      title="Subjects Assigned to Me"
      description="View and manage the subjects assigned to you by institution!"
      teacherId={user?.id ?? undefined}
      showStats={false}
      showDetails={canView}
      showEdit={canEdit}
      showDelete={canDelete}
      showCreate={canCreate}
    />
  );
}
