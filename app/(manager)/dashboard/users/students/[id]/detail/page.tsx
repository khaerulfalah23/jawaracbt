import { StudentDetailClient } from "@/components/students/detail/StudentDetailClient";

type DetailStudentPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DetailStudentPage({
  params,
}: DetailStudentPageProps) {
  const { id } = await params;

  return <StudentDetailClient studentId={id} />;
}
