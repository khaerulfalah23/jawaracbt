import { TopicDetailClient } from "@/components/topics/detail/TopicDetailClient";

type DetailTopicPageProps = {
  params: Promise<{
    id: string;
  }>;
};

export default async function DetailTopicPage({
  params,
}: DetailTopicPageProps) {
  const { id } = await params;

  return <TopicDetailClient topicId={id} />;
}
