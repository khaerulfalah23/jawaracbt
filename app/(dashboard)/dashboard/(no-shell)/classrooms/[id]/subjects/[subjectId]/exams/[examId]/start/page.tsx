import { TakeExamClient } from "@/components/subject-exams/take/TakeExamClient";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

export const metadata = {
  title: "Take Exam | JawaraCBT",
};

type TakeExamPageProps = {
  params: Promise<{
    id: string;
    subjectId: string;
    examId: string;
  }>;
};

export default async function TakeExamPage({ params }: TakeExamPageProps) {
  await requirePermission("exams.view", { redirectTo: "/login" });
  const { id, subjectId, examId } = await params;

  return (
    <TakeExamClient
      examId={examId}
      backHref={`/dashboard/classrooms/${id}/subjects/${subjectId}/exams`}
    />
  );
}
