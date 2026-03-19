import { AssignStudentsToClassroomClient } from "@/components/classrooms/assignments/AssignStudentsToClassroomClient";

type AssignStudentsToClassroomPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AssignStudentsToClassroomPage({
  params,
}: AssignStudentsToClassroomPageProps) {
  const { id } = await params;

  return <AssignStudentsToClassroomClient classroomId={id} />;
}
