import { FinishExamClient } from "@/components/subject-exams/finish/FinishExamClient";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

export const metadata = {
  title: "Exam Finished | JawaraCBT",
};

type FinishExamPageProps = {
  params: Promise<{
    id: string;
    subjectId: string;
    examId: string;
  }>;
};

export default async function FinishExamPage({ params }: FinishExamPageProps) {
  await requirePermission("exams.view", { redirectTo: "/login" });
  const { id, subjectId, examId } = await params;

  return (
    <FinishExamClient
      examId={examId}
      backToDashboardHref="/dashboard/overview"
      viewResultsHref={`/dashboard/classrooms/${id}/subjects/${subjectId}/exams/${examId}/results`}
    />
  );
}
