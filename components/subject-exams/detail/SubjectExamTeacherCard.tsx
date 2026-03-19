import Image from "next/image";
import { CheckCircle, Users } from "lucide-react";
import type { SubjectExamTeacherInfo } from "@/types/subjects/exams";

const fallbackAchievements = [
  "10+ years of mathematics teaching experience",
  "PhD in Applied Mathematics from Stanford University",
  "Excellence in Teaching Award recipient 2023",
];

type SubjectExamTeacherCardProps = {
  teacher: SubjectExamTeacherInfo | null;
};

export function SubjectExamTeacherCard({
  teacher,
}: SubjectExamTeacherCardProps) {
  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold ml-5">
          Subject Teacher
        </h3>
      </div>
      <div className="bg-white rounded-[20px] px-6 py-6">
        {teacher ? (
          <>
            <div className="text-center">
              {teacher.photoUrl ? (
                <Image
                  src={teacher.photoUrl}
                  alt={teacher.name}
                  width={64}
                  height={64}
                  unoptimized
                  className="w-16 h-16 rounded-full object-cover mx-auto mb-3"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-gray-400" />
                </div>
              )}
              <h5 className="text-brand-dark text-base font-bold mb-1">
                {teacher.name}
              </h5>
              <p className="text-gray-500 text-sm mb-4">{teacher.email}</p>
            </div>

            <div className="border-t border-gray-300 mb-4" />

            {(teacher.achievements.length > 0
              ? teacher.achievements
              : fallbackAchievements
            ).map((achievement, index) => (
              <div key={index} className="flex items-start gap-2 mb-3 last:mb-0">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <p className="text-brand-dark text-xs font-semibold">
                  {achievement}
                </p>
              </div>
            ))}
          </>
        ) : (
          <div className="text-sm text-gray-500 text-center">
            No teacher assigned.
          </div>
        )}
      </div>
    </div>
  );
}
