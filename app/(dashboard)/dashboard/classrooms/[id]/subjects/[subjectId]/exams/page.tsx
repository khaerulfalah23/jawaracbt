import { SubjectExamsClient } from "@/components/subject-exams/SubjectExamsClient";
import { createClient } from "@/lib/supabase/server";

type ClassroomSubjectExamsPageProps = {
  params: Promise<{
    id: string;
    subjectId: string;
  }>;
};

export default async function ClassroomSubjectExamsPage({
  params,
}: ClassroomSubjectExamsPageProps) {
  const { id, subjectId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <SubjectExamsClient
      subjectId={subjectId}
      canManage={false}
      basePath={`/dashboard/classrooms/${id}/detail`}
      guidelineBasePath={`/dashboard/classrooms/${id}/subjects`}
      studentId={user?.id ?? undefined}
    />
  );
}
