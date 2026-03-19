import { EditTeacherForm } from "@/components/teachers/form/EditTeacherForm";

type EditTeacherPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditTeacherPage({
  params,
}: EditTeacherPageProps) {
  const { id } = await params;

  return <EditTeacherForm teacherId={id} />;
}
