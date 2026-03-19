import type { LucideIcon } from "lucide-react";
import { BookOpen, Clock, GraduationCap, Layers } from "lucide-react";
import type { TopicListItem } from "@/types/topics";

export type TopicStat = {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
};

export const buildTopicStats = (
  topics: TopicListItem[],
  totalSubjects: number,
): TopicStat[] => {
  const totalTopics = topics.length;
  const now = new Date();
  const recentTopics = topics.filter((topic) => {
    if (!topic.createdAt) return false;
    const createdAt = new Date(topic.createdAt);
    if (Number.isNaN(createdAt.getTime())) return false;
    const diffDays =
      (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays <= 30;
  }).length;

  const stats: TopicStat[] = [
    {
      title: "Total Topics",
      value: totalTopics.toString(),
      subtitle: "All topics",
      icon: BookOpen,
      iconBg: "bg-[#C5E151]",
    },
    {
      title: "Active Topics",
      value: totalTopics.toString(),
      subtitle: "Currently in use",
      icon: Layers,
      iconBg: "bg-[#82D9D7]",
    },
    {
      title: "Total Subjects",
      value: totalSubjects.toString(),
      subtitle: "Across all topics",
      icon: GraduationCap,
      iconBg: "bg-[#82D9D7]",
    },
    {
      title: "Recent Topics",
      value: recentTopics.toString(),
      subtitle: "Added this month",
      icon: Clock,
      iconBg: "bg-[#C5E151]",
    },
  ];

  return stats;
};

export function TopicsStatsGrid({ stats }: { stats: TopicStat[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <TopicStatCard key={stat.title} stat={stat} />
      ))}
    </div>
  );
}

function TopicStatCard({ stat }: { stat: TopicStat }) {
  const Icon = stat.icon;

  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
      <div className="mb-4">
        <h3 className="text-[#0F172A] text-lg font-bold ml-5">{stat.title}</h3>
      </div>
      <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[#0F172A] text-3xl font-extrabold leading-tight my-2">
              {stat.value}
            </p>
            <p className="text-green-600 text-sm font-medium">
              {stat.subtitle}
            </p>
          </div>
          <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
            <div
              className={`w-full h-full absolute ${stat.iconBg} rounded-[22px]`}
            />
            <Icon className="w-6 h-6 text-[#0C1C3C] relative z-10" />
          </div>
        </div>
      </div>
    </div>
  );
}
