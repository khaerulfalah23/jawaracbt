import { EditStudentForm } from "@/components/students/form/EditStudentForm";

type EditStudentPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditStudentPage({
  params,
}: EditStudentPageProps) {
  const { id } = await params;

  return <EditStudentForm studentId={id} />;
}
