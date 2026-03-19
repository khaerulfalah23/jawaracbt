import {
  Calendar,
  CirclePlay,
  ClipboardList,
  Edit,
  FileText,
  Settings,
  Trash2,
  Users,
} from "lucide-react";
import type { SubjectExamItem } from "@/types/subjects/exams";

type SubjectExamCardProps = {
  exam: SubjectExamItem;
  canManage: boolean;
  isDeleting: boolean;
  onManage: (examId: string) => void;
  onEdit: (examId: string) => void;
  onDelete: (examId: string, examTitle: string) => void;
  onGuideline?: (examId: string) => void;
  onStart?: (examId: string) => void;
};

const getStatusBadge = (status: SubjectExamItem["status"]) => {
  switch (status) {
    case "active":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
          <span className="w-2 h-2 bg-green-500 rounded-full" />
          Active
        </span>
      );
    case "completed":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800">
          <span className="w-2 h-2 bg-blue-500 rounded-full" />
          Completed
        </span>
      );
    case "closed":
      return (
        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs bg-red-100 text-red-800">
          <span className="w-2 h-2 bg-red-500 rounded-full" />
          Closed
        </span>
      );
  }
};

export function SubjectExamCard({
  exam,
  canManage,
  isDeleting,
  onManage,
  onEdit,
  onDelete,
  onGuideline,
  onStart,
}: SubjectExamCardProps) {
  const guidelineDisabled = !onGuideline;
  const startDisabled = !onStart || exam.isCompleted;

  return (
    <div className="p-4 border border-[#DCDEDD] rounded-[12px] hover:shadow-lg transition-all duration-300 hover:border-[#EF3F09]">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start mb-4">
        <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden flex-shrink-0">
          <div className="w-full h-full absolute rounded-[22px] bg-[#C5E151]" />
          <ClipboardList className="w-6 h-6 text-[#0C1C3C] relative z-10" />
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <h5 className="text-brand-dark text-base font-semibold">
              {exam.title}
            </h5>
            {getStatusBadge(exam.status)}
          </div>
          <div className="flex flex-wrap items-center gap-4 text-gray-600 text-sm mb-2">
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4 text-gray-600" />
              <span>Due: {exam.dueDate}</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4 text-gray-600" />
              <span>
                {exam.studentsCount} Students{" "}
                {exam.status === "active" ? "Enrolled" : "Participated"}
              </span>
            </div>
          </div>
        </div>
      </div>
      {canManage ? (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={() => onManage(exam.id)}
            className="cursor-pointer px-3 py-2 border border-[#DCDEDD] rounded-[8px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center justify-center gap-1 flex-1"
          >
            <Settings className="w-4 h-4 text-[#0C1C3C]" />
            <span className="text-[#0C1C3C]">Manage Exam</span>
          </button>
          <button
            type="button"
            onClick={() => onEdit(exam.id)}
            className="cursor-pointer px-3 py-2 border border-[#DCDEDD] rounded-[8px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center justify-center gap-1 flex-1"
          >
            <Edit className="w-4 h-4 text-[#0C1C3C]" />
            <span className="text-[#0C1C3C]">Edit</span>
          </button>
          <button
            type="button"
            onClick={() => onDelete(exam.id, exam.title)}
            className="cursor-pointer px-3 py-2 border border-red-300 rounded-[8px] text-sm font-medium hover:border-red-500 transition-all duration-300 flex items-center justify-center gap-1 hover:bg-red-50 flex-1"
            disabled={isDeleting}
          >
            <Trash2 className="w-4 h-4 text-red-600" />
            <span className="text-red-600">Delete</span>
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={onGuideline ? () => onGuideline(exam.id) : undefined}
            disabled={guidelineDisabled}
            className={`px-3 py-2 border rounded-[8px] text-sm font-medium transition-all duration-300 flex items-center justify-center gap-1 flex-1 ${
              guidelineDisabled
                ? "cursor-not-allowed border-[#DCDEDD] text-gray-400 bg-gray-50"
                : "cursor-pointer border-blue-500 text-blue-600 hover:bg-blue-50 hover:border-blue-500"
            }`}
          >
            <FileText
              className={`w-4 h-4 ${
                guidelineDisabled ? "text-gray-400" : "text-blue-500"
              }`}
            />
            <span className={guidelineDisabled ? "text-gray-400" : "text-blue-600"}>
              Exam Guideline
            </span>
          </button>
          <button
            type="button"
            onClick={onStart && !startDisabled ? () => onStart(exam.id) : undefined}
            disabled={startDisabled}
            className={`px-3 py-2 border rounded-[8px] text-sm font-medium transition-all duration-300 flex items-center justify-center gap-1 flex-1 ${
              startDisabled
                ? "cursor-not-allowed bg-gray-300 border-[#DCDEDD] text-gray-700"
                : "cursor-pointer bg-orange-600 border border-orange-600 hover:bg-orange-700 hover:border-orange-700 text-white"
            }`}
          >
            <CirclePlay
              className={
                startDisabled ? "w-4 h-4 text-gray-700" : "w-4 h-4 text-white"
              }
            />
            <span className={startDisabled ? "text-gray-700" : "text-white"}>
              {exam.isCompleted ? "Completed" : "Start Exam"}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
