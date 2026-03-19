import { EditClassroomForm } from "@/components/classrooms/form/EditClassroomForm";

type EditClassroomPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditClassroomPage({
  params,
}: EditClassroomPageProps) {
  const { id } = await params;

  return <EditClassroomForm classroomId={id} />;
}
