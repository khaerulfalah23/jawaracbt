import type { LucideIcon } from "lucide-react";
import {
  CheckCircle,
  Clock,
  GraduationCap,
  UserCheck,
} from "lucide-react";
import type { SubjectsStats } from "@/types/subjects";

export type SubjectStat = {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
};

export const buildStats = (stats?: SubjectsStats): SubjectStat[] => {
  const totalSubjects = stats?.totalSubjects ?? 0;
  const activeSubjects = stats?.activeSubjects ?? 0;
  const teachersAssigned = stats?.teachersAssigned ?? 0;
  const recentSubjects = stats?.recentSubjects ?? 0;

  return [
    {
      title: "Total Subjects",
      value: totalSubjects.toLocaleString(),
      subtitle: `+${recentSubjects} this month`,
      icon: GraduationCap,
      iconBg: "bg-[#C5E151]",
    },
    {
      title: "Active Subjects",
      value: activeSubjects.toLocaleString(),
      subtitle: "Currently assigned",
      icon: CheckCircle,
      iconBg: "bg-[#82D9D7]",
    },
    {
      title: "Teachers Assigned",
      value: teachersAssigned.toLocaleString(),
      subtitle: "Across all subjects",
      icon: UserCheck,
      iconBg: "bg-[#FAAC7B]",
    },
    {
      title: "Recent Subjects",
      value: recentSubjects.toLocaleString(),
      subtitle: "Added this month",
      icon: Clock,
      iconBg: "bg-[#C5E151]",
    },
  ];
};

export function SubjectsStatsGrid({ stats }: { stats: SubjectStat[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <SubjectsStatCard key={stat.title} stat={stat} />
      ))}
    </div>
  );
}

function SubjectsStatCard({ stat }: { stat: SubjectStat }) {
  const Icon = stat.icon;

  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold ml-5">{stat.title}</h3>
      </div>
      <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
              {stat.value}
            </p>
            <p className="text-success text-sm font-medium">{stat.subtitle}</p>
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
