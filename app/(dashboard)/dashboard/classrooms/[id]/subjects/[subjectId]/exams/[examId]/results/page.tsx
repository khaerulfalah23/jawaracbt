import { ExamAnswersClient } from "@/components/subject-exams/results/ExamAnswersClient";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

type ExamAnswersPageProps = {
  params: Promise<{
    id: string;
    subjectId: string;
    examId: string;
  }>;
};

export default async function ExamAnswersPage({
  params,
}: ExamAnswersPageProps) {
  await requirePermission("exams.view", { redirectTo: "/login" });
  const { id, subjectId, examId } = await params;

  return (
    <ExamAnswersClient
      examId={examId}
      backHref={`/dashboard/classrooms/${id}/subjects/${subjectId}/exams`}
    />
  );
}
