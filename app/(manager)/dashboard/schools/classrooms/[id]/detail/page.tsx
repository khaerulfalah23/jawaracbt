import { ClassroomDetailClient } from "@/components/classrooms/detail/ClassroomDetailClient";

type DetailClassroomPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DetailClassroomPage({
  params,
}: DetailClassroomPageProps) {
  const { id } = await params;

  return <ClassroomDetailClient classroomId={id} manageExamsEnabled={false} />;
}
