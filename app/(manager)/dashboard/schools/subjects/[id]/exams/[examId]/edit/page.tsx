import { EditExamForm } from "@/components/subject-exams/form/EditExamForm";

type EditExamPageProps = {
  params: Promise<{
    id: string;
    examId: string;
  }>;
};

export default async function EditExamPage({ params }: EditExamPageProps) {
  const { id, examId } = await params;

  return (
    <EditExamForm
      subjectId={id}
      examId={examId}
      basePath="/dashboard/schools/subjects"
    />
  );
}
