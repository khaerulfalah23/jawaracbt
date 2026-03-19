import { ExamAnswersClient } from "@/components/subject-exams/results/ExamAnswersClient";
import { getPermissionsFromHeaders } from "@/lib/auth/permissions/getPermissionsFromHeaders";
import { hasPermission } from "@/lib/auth/permissions/permissions";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

type ExamAnswerStudentPageProps = {
  params: Promise<{
    id: string;
    examId: string;
    studentId: string;
  }>;
};

export default async function ExamAnswerStudentPage({
  params,
}: ExamAnswerStudentPageProps) {
  await requirePermission("exams.view", { redirectTo: "/login" });
  const permissions = await getPermissionsFromHeaders();
  const canGrade = hasPermission(permissions, "exams.manage");
  const { id, examId, studentId } = await params;

  return (
    <ExamAnswersClient
      examId={examId}
      studentId={studentId}
      canGrade={canGrade}
      backHref={`/dashboard/subjects/${id}/exams/${examId}/detail`}
    />
  );
}
