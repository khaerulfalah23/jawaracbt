import {
  Calendar,
  ClipboardCheck,
  Clock,
  Star,
} from "lucide-react";
import type { SubjectExamStats } from "@/types/subjects/exams";

type SubjectExamStatsGridProps = {
  stats: SubjectExamStats;
};

const statusMap = {
  active: {
    label: "Active",
    description: "Currently active",
    badgeClass: "bg-green-100 text-green-800",
    dotClass: "bg-green-500",
  },
  completed: {
    label: "Completed",
    description: "Exam completed",
    badgeClass: "bg-blue-100 text-blue-800",
    dotClass: "bg-blue-500",
  },
  closed: {
    label: "Closed",
    description: "Upcoming exam",
    badgeClass: "bg-gray-100 text-gray-700",
    dotClass: "bg-gray-500",
  },
};

export function SubjectExamStatsGrid({ stats }: SubjectExamStatsGridProps) {
  const statusMeta = statusMap[stats.status];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 max-w-full lg:max-w-none">
      <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
        <div className="mb-4">
          <h3 className="text-brand-dark text-lg font-bold ml-5">
            Exam Status
          </h3>
        </div>
        <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="my-2">
                <span
                  className={`inline-flex items-center gap-1 px-3 py-2 rounded-full text-sm font-bold ${statusMeta.badgeClass}`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${statusMeta.dotClass}`}
                  />
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-success text-sm font-medium">
                {statusMeta.description}
              </p>
            </div>
            <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
              <div className="w-full h-full absolute bg-[#C5E151] rounded-[22px]" />
              <ClipboardCheck className="w-6 h-6 text-[#0C1C3C] relative z-10" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
        <div className="mb-4">
          <h3 className="text-brand-dark text-lg font-bold ml-5">
            Total Points
          </h3>
        </div>
        <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
                {stats.totalPoints}
              </p>
              <p className="text-success text-sm font-medium">
                Maximum points
              </p>
            </div>
            <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
              <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[22px]" />
              <Star className="w-6 h-6 text-[#0C1C3C] relative z-10" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
        <div className="mb-4">
          <h3 className="text-brand-dark text-lg font-bold ml-5">Duration</h3>
        </div>
        <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
                {stats.durationLabel}
              </p>
              <p className="text-success text-sm font-medium">
                Exam duration
              </p>
            </div>
            <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
              <div className="w-full h-full absolute bg-[#82D9D7] rounded-[22px]" />
              <Clock className="w-6 h-6 text-[#0C1C3C] relative z-10" />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
        <div className="mb-4">
          <h3 className="text-brand-dark text-lg font-bold ml-5">Due Date</h3>
        </div>
        <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
                {stats.dueDateLabel}
              </p>
              <p className="text-success text-sm font-medium">Deadline</p>
            </div>
            <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
              <div className="w-full h-full absolute bg-[#D8B0FF] rounded-[22px]" />
              <Calendar className="w-6 h-6 text-[#0C1C3C] relative z-10" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
