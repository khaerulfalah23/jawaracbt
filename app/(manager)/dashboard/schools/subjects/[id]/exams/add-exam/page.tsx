import { AddExamForm } from "@/components/subject-exams/form/AddExamForm";

type AddExamPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AddExamPage({ params }: AddExamPageProps) {
  const { id } = await params;

  return (
    <AddExamForm subjectId={id} basePath="/dashboard/schools/subjects" />
  );
}
