import { AssignSubjectsToClassroomClient } from "@/components/classrooms/assignments/AssignSubjectsToClassroomClient";

type AssignSubjectsToClassroomPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AssignSubjectsToClassroomPage({
  params,
}: AssignSubjectsToClassroomPageProps) {
  const { id } = await params;

  return <AssignSubjectsToClassroomClient classroomId={id} />;
}
