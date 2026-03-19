"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ChevronRight, Edit, School } from "lucide-react";

type ClassroomDetailHeaderProps = {
  classroomName: string;
  photoUrl: string | null;
  gradeLabel: string;
  studentCountLabel: string;
  subjectCountLabel: string;
  onBack: () => void;
  onEdit?: () => void;
  showEdit?: boolean;
  classroomsHref?: string;
};

export function ClassroomDetailHeader({
  classroomName,
  photoUrl,
  onBack,
  onEdit,
  showEdit = true,
  classroomsHref = "/dashboard/schools/classrooms",
}: ClassroomDetailHeaderProps) {
  return (
    <>
      <div className="my-4">
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/dashboard/overview"
            className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
          >
            Dashboard
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <Link
            href={classroomsHref}
            className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
          >
            Classrooms
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400" />
          <span className="text-brand-dark font-medium">Classroom Details</span>
        </nav>
      </div>

      <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
        <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="w-16 h-16 sm:w-20 sm:h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden shrink-0">
              {photoUrl ? (
                <Image
                  src={photoUrl}
                  alt={classroomName}
                  width={80}
                  height={72}
                  sizes="(max-width: 640px) 64px, 80px"
                  className="w-full h-full object-cover"
                  unoptimized
                />
              ) : (
                <>
                  <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
                  <School className="w-8 h-8 sm:w-10 sm:h-10 text-[#1F2937] relative z-10" />
                </>
              )}
            </div>
            <div>
              <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                {classroomName}
              </h1>
              <p className="text-brand-dark text-base font-normal">
                View and manage classroom information
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={onBack}
              className="w-full sm:w-auto cursor-pointer px-4 justify-center py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4 text-[#0C1C3C]" />
              <span className="text-[#0C1C3C]">Back</span>
            </button>
            {showEdit && onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                className="w-full sm:w-auto cursor-pointer px-4 py-3 justify-center bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center gap-2"
              >
                <Edit className="w-4 h-4" />
                <span>Edit Classroom</span>
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </>
  );
}
