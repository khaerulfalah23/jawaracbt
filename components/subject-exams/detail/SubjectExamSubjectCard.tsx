import Image from "next/image";
import { ClipboardList, Users } from "lucide-react";
import type { SubjectExamSubjectInfo } from "@/types/subjects/exams";

type SubjectExamSubjectCardProps = {
  subject: SubjectExamSubjectInfo;
};

export function SubjectExamSubjectCard({
  subject,
}: SubjectExamSubjectCardProps) {
  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold ml-5">
          Subject Information
        </h3>
      </div>
      <div className="bg-white rounded-[20px] px-6 py-6">
        <div className="mb-4">
          <div className="relative">
            {subject.imageUrl ? (
              <Image
                src={subject.imageUrl}
                alt={subject.name}
                width={320}
                height={128}
                unoptimized
                className="w-full h-32 object-cover rounded-[12px]"
              />
            ) : (
              <div className="w-full h-32 rounded-[12px] border border-dashed border-[#DCDEDD] flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-gray-400" />
              </div>
            )}
            <span className="absolute bottom-2 left-2 text-[#0C1C3C] text-xs font-semibold bg-[#C5E151] px-2 py-1 rounded shadow-lg">
              {subject.category}
            </span>
          </div>
        </div>
        <div>
          <h4 className="text-brand-dark text-lg font-bold mb-3">
            {subject.name}
          </h4>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">
                {subject.studentsEnrolled} Students Enrolled
              </span>
            </div>
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-gray-600" />
              <span className="text-sm text-gray-600">
                {subject.totalExams} Total Exams
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
