import Image from "next/image";
import Link from "next/link";
import { Book, Edit, Eye, ShieldCheck, Trash2 } from "lucide-react";
import type { TeacherListItem } from "@/types/users/teachers";

type TeacherCardProps = {
  teacher: TeacherListItem;
  onDelete: (teacher: TeacherListItem) => void;
};

export function TeacherCard({ teacher, onDelete }: TeacherCardProps) {
  const initials = getInitials(teacher.name);

  return (
    <div className="bg-white border border-gray-200 rounded-[16px] p-4 hover:shadow-lg transition-all duration-300 hover:border-[#EF3F09]">
      <div className="mb-4 flex justify-center">
        {teacher.avatarUrl ? (
          <Image
            src={teacher.avatarUrl}
            alt={teacher.name}
            width={100}
            height={100}
            className="w-[100px] h-[100px] object-cover rounded-full border border-gray-300 p-1.5"
            loading="lazy"
          />
        ) : (
          <div className="w-[100px] h-[100px] rounded-full border border-gray-300 bg-[#F7F7F7] flex items-center justify-center text-lg font-semibold text-[#0F172A]">
            {initials}
          </div>
        )}
      </div>

      <div className="mb-4">
        <h3 className="text-[#0F172A] text-lg font-bold mb-1">
          {teacher.name}
        </h3>
        <p className="text-gray-500 text-sm font-normal mb-2">
          {teacher.email}
        </p>

        <div className="flex items-center gap-4 text-sm text-gray-600">
          <div className="flex items-center gap-1">
            <Book className="w-4 h-4" />
            <span>{teacher.subjectsCount} Subjects</span>
          </div>

          <div className="flex items-center gap-1">
            <ShieldCheck className="w-4 h-4 text-gray-600" />
            <span>{teacher.certified ? "Certified" : "Not Certified"}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center flex-wrap gap-2">
        <Link
          href={`/dashboard/users/teachers/${teacher.id}/detail`}
          className="border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 flex-1"
        >
          <Eye className="w-4 h-4 text-[#0F172A]" />
          <span className="text-[#0F172A] text-sm font-medium">Details</span>
        </Link>

        <Link
          href={`/dashboard/users/teachers/${teacher.id}/edit`}
          className="cursor-pointer border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 flex-1"
        >
          <Edit className="w-4 h-4 text-[#0F172A]" />
          <span className="text-[#0F172A] text-sm font-medium">Edit</span>
        </Link>

        <button
          type="button"
          onClick={() => onDelete(teacher)}
          className="cursor-pointer border border-[#DCDEDD] rounded-xl hover:border-red-300 focus:border-red-300 transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 hover:bg-red-50 flex-1"
        >
          <Trash2 className="w-4 h-4 text-red-600" />
          <span className="text-red-600 text-sm font-medium">Delete</span>
        </button>
      </div>
    </div>
  );
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
