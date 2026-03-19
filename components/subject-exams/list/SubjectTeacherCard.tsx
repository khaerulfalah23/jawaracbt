import Image from "next/image";
import { CheckCircle, Users } from "lucide-react";
import type { SubjectExamsTeacher } from "@/types/subjects/exams";

const fallbackHighlights = [
  "10+ years of mathematics teaching experience",
  "PhD in Applied Mathematics from Stanford University",
  "Excellence in Teaching Award recipient 2023",
];

type SubjectTeacherCardProps = {
  teacher: SubjectExamsTeacher | null | undefined;
};

export function SubjectTeacherCard({ teacher }: SubjectTeacherCardProps) {
  return (
    <div className="bg-white rounded-[20px] px-6 py-6">
      <h4 className="text-brand-dark text-sm font-semibold mb-4">
        Subject Teacher
      </h4>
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
            <h5 className="text-brand-dark text-base font-semibold">
              {teacher.name}
            </h5>
            <p className="text-gray-500 text-sm mb-4">{teacher.email}</p>
          </div>

          <div className="border-t border-gray-200 mb-4" />

          {(teacher.highlights.length > 0
            ? teacher.highlights
            : fallbackHighlights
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
  );
}
