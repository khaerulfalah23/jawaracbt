import type { LucideIcon } from "lucide-react";
import { CheckCircle, Clock, GraduationCap, UserCheck } from "lucide-react";
import type { TeacherListItem } from "@/types/users/teachers";

export type TeacherStat = {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
};

type TeacherStatsTotals = {
  totalTeachers?: number;
  activeTeachers?: number;
  subjectsCovered?: number;
  recentTeachers?: number;
};

export const buildTeacherStats = (
  teachers: TeacherListItem[],
  totals?: TeacherStatsTotals,
): TeacherStat[] => {
  const totalTeachers = totals?.totalTeachers ?? teachers.length;
  const totalSubjects =
    totals?.subjectsCovered ??
    teachers.reduce((sum, teacher) => sum + teacher.subjectsCount, 0);
  const activeTeachers = totals?.activeTeachers ?? totalTeachers;
  const recentTeachers = totals?.recentTeachers ?? 0;

  const stats: TeacherStat[] = [
    {
      title: "Total Teachers",
      value: totalTeachers.toLocaleString(),
      subtitle: "All registered teachers",
      icon: UserCheck,
      iconBg: "bg-[#FAAC7B]",
    },
    {
      title: "Active Teachers",
      value: activeTeachers.toLocaleString(),
      subtitle: "Currently teaching",
      icon: CheckCircle,
      iconBg: "bg-[#82D9D7]",
    },
    {
      title: "Subjects Covered",
      value: totalSubjects.toLocaleString(),
      subtitle: "All subjects assigned",
      icon: GraduationCap,
      iconBg: "bg-[#C5E151]",
    },
    {
      title: "Recent Additions",
      value: recentTeachers.toLocaleString(),
      subtitle: "Added this month",
      icon: Clock,
      iconBg: "bg-[#C5E151]",
    },
  ];

  return stats;
};

export function TeachersStatsGrid({ stats }: { stats: TeacherStat[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <TeacherStatCard key={stat.title} stat={stat} />
      ))}
    </div>
  );
}

function TeacherStatCard({ stat }: { stat: TeacherStat }) {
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
