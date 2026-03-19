import Image from "next/image";
import { CheckCircle, ClipboardList } from "lucide-react";

export type SubjectExamsSummaryData = {
  name: string;
  imageUrl: string | null | undefined;
  category: string;
  totalExams: number;
  activeExams: number;
};

type SubjectExamsSummaryProps = {
  subject: SubjectExamsSummaryData;
};

export function SubjectExamsSummary({ subject }: SubjectExamsSummaryProps) {
  return (
    <div className="mb-6 p-4 bg-gray-50 border border-[#DCDEDD] rounded-[16px]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative">
          {subject.imageUrl ? (
            <Image
              src={subject.imageUrl}
              alt={subject.name}
              width={112}
              height={80}
              unoptimized
              className="w-28 h-20 object-cover rounded-[8px]"
            />
          ) : (
            <div className="w-28 h-20 rounded-[8px] bg-white border border-dashed border-[#DCDEDD] flex items-center justify-center">
              <ClipboardList className="w-6 h-6 text-gray-400" />
            </div>
          )}
          <span className="absolute bottom-1 left-1 text-[#0C1C3C] text-xs font-semibold bg-[#C5E151] px-1 py-0.5 rounded shadow-lg">
            {subject.category}
          </span>
        </div>
        <div className="flex-1">
          <h4 className="text-brand-dark text-lg font-bold mb-1">
            {subject.name}
          </h4>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <ClipboardList className="w-4 h-4 text-gray-600" />
              <span>{subject.totalExams} Total Exams</span>
            </div>
            <div className="flex items-center gap-1">
              <CheckCircle className="w-4 h-4 text-gray-600" />
              <span>{subject.activeExams} Active</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
