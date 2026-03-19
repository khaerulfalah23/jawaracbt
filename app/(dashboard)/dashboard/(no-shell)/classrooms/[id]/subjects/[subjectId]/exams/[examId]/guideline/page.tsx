import { SubjectExamGuidelineClient } from "@/components/subject-exams/guideline/SubjectExamGuidelineClient";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

export const metadata = {
  title: "Exam Guideline | JawaraCBT",
};

type ClassroomSubjectExamGuidelinePageProps = {
  params: Promise<{
    id: string;
    subjectId: string;
    examId: string;
  }>;
};

export default async function ClassroomSubjectExamGuidelinePage({
  params,
}: ClassroomSubjectExamGuidelinePageProps) {
  await requirePermission("exams.view", { redirectTo: "/login" });
  const { id, examId } = await params;

  return (
    <SubjectExamGuidelineClient
      examId={examId}
      startBasePath={`/dashboard/classrooms/${id}/subjects`}
    />
  );
}
