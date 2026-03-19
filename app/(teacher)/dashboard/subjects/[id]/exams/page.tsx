import { createClient } from "@/lib/supabase/server";
import { SubjectExamsClient } from "@/components/subject-exams/SubjectExamsClient";

type SubjectExamsPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function SubjectExamsPage({
  params,
}: SubjectExamsPageProps) {
  const { id } = await params;
  const canManage = true;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <SubjectExamsClient
      subjectId={id}
      teacherId={user?.id ?? undefined}
      canManage={canManage}
      basePath="/dashboard/subjects"
    />
  );
}
