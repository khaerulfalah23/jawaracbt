import type { LucideIcon } from "lucide-react";
import { CheckCircle, GraduationCap, TrendingUp, UserCheck } from "lucide-react";
import type { StudentListItem } from "@/types/users/students";

export type StudentStat = {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
};

type StudentStatsTotals = {
  totalStudents?: number;
  activeStudents?: number;
  classesEnrolled?: number;
};

export const buildStudentStats = (
  students: StudentListItem[],
  totals?: StudentStatsTotals,
): StudentStat[] => {
  const totalStudents = totals?.totalStudents ?? students.length;
  const activeStudents = totals?.activeStudents ?? totalStudents;
  const classesEnrolled =
    totals?.classesEnrolled ??
    new Set(students.map((student) => student.program).filter(Boolean)).size;

  const stats: StudentStat[] = [
    {
      title: "Total Students",
      value: totalStudents.toLocaleString(),
      subtitle: "All registered students",
      icon: UserCheck,
      iconBg: "bg-[#82D9D7]",
    },
    {
      title: "Active Students",
      value: activeStudents.toLocaleString(),
      subtitle: "Currently enrolled",
      icon: CheckCircle,
      iconBg: "bg-[#C5E151]",
    },
    {
      title: "Classes Enrolled",
      value: classesEnrolled.toLocaleString(),
      subtitle: "Across all grades",
      icon: GraduationCap,
      iconBg: "bg-[#FAAC7B]",
    },
    {
      title: "Performance Rate",
      value: "0%",
      subtitle: "Not available yet",
      icon: TrendingUp,
      iconBg: "bg-[#82D9D7]",
    },
  ];

  return stats;
};

export function StudentsStatsGrid({ stats }: { stats: StudentStat[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <StudentStatCard key={stat.title} stat={stat} />
      ))}
    </div>
  );
}

function StudentStatCard({ stat }: { stat: StudentStat }) {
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
