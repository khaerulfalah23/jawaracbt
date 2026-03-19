import { EditTopicForm } from "@/components/topics/form/EditTopicForm";

type EditTopicPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function EditTopicPage({
  params,
}: EditTopicPageProps) {
  const { id } = await params;

  return <EditTopicForm topicId={id} />;
}
