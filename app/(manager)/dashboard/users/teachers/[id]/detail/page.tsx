import { TeacherDetailClient } from "@/components/teachers/detail/TeacherDetailClient";

type TeacherDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DetailTeacherPage({
  params,
}: TeacherDetailPageProps) {
  const { id } = await params;

  return <TeacherDetailClient teacherId={id} />;
}
