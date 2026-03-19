import { EditSubjectForm } from "@/components/subjects/form/EditSubjectForm";

type EditSubjectPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditSubjectPage({
  params,
}: EditSubjectPageProps) {
  const { id } = await params;

  return (
    <EditSubjectForm
      subjectId={id}
      basePath="/dashboard/subjects"
      dashboardHref="/dashboard/subjects"
    />
  );
}
