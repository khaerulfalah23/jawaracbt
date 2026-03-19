"use client";

import Image from "next/image";
import Link from "next/link";
import type { ClassroomListItem } from "@/types/classrooms";
import { Book, Building, Eye, Settings, Trash2, Users } from "lucide-react";

type ClassroomCardProps = {
  classroom: ClassroomListItem;
  onDelete: (classroom: ClassroomListItem) => void;
  showDelete?: boolean;
  manageVariant?: "manage" | "view";
  basePath?: string;
};

export function ClassroomCard({
  classroom,
  onDelete,
  showDelete = true,
  manageVariant = "manage",
  basePath = "/dashboard/schools/classrooms",
}: ClassroomCardProps) {
  const ManageIcon = manageVariant === "view" ? Eye : Settings;
  const manageLabel =
    manageVariant === "view" ? "View Classroom" : "Manage";

  return (
    <div
      className="classroom-card bg-white border border-gray-200 rounded-[16px] p-4 hover:shadow-lg transition-all duration-300 hover:border-[#EF3F09]"
      data-name={classroom.name}
    >
      <div className="mb-4 relative">
        {classroom.imageUrl ? (
          <Image
            src={classroom.imageUrl}
            alt={classroom.name}
            width={400}
            height={200}
            unoptimized
            className="w-full h-32 object-cover rounded-[12px] mb-3"
          />
        ) : (
          <div className="w-full h-32 rounded-[12px] mb-3 bg-[#F7F7F7] border border-dashed border-[#DCDEDD] flex items-center justify-center">
            <Building className="w-8 h-8 text-gray-400" />
          </div>
        )}
        <span className="absolute bottom-2 right-2 text-[#0C1C3C] text-xs font-semibold bg-[#C5E151] px-2 py-1 rounded-lg shadow-lg">
          {classroom.grade}
        </span>
      </div>
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold mb-1">
          {classroom.name}
        </h3>
        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Book className="w-4 h-4" />
            <span>{classroom.subjectsCount} Subjects</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{classroom.studentsCount} Students</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Link
          href={`${basePath}/${classroom.id}/detail`}
          className="btn-details border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 flex-1"
        >
          <ManageIcon className="w-4 h-4 text-brand-dark" />
          <span className="text-brand-dark text-sm font-medium">
            {manageLabel}
          </span>
        </Link>

        {showDelete ? (
          <button
            type="button"
            onClick={() => onDelete(classroom)}
            className="btn-details border border-[#DCDEDD] rounded-xl hover:border-red-300 focus:border-red-300 transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 hover:bg-red-50 flex-1"
          >
            <Trash2 className="w-4 h-4 text-red-600" />
            <span className="text-red-600 text-sm font-medium">Delete</span>
          </button>
        ) : null}
      </div>
    </div>
  );
}
