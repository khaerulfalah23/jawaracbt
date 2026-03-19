import Image from "next/image";
import Link from "next/link";
import type { SubjectListItem } from "@/types/subjects";
import { Edit, Eye, GraduationCap, Trash2 } from "lucide-react";

type SubjectCardProps = {
  subject: SubjectListItem;
  onDelete: (subject: SubjectListItem) => void;
  basePath: string;
  showDetails: boolean;
  showEdit: boolean;
  showDelete: boolean;
};

export function SubjectCard({
  subject,
  onDelete,
  basePath,
  showDetails,
  showEdit,
  showDelete,
}: SubjectCardProps) {
  const description = truncateText(subject.description, 60);
  const teacherInitials = getInitials(subject.teacher.name);
  const resolveSubjectHref = (suffix: string) => {
    const trimmed = basePath.replace(/\/$/, "");
    return `${trimmed}${suffix.startsWith("/") ? suffix : `/${suffix}`}`;
  };

  return (
    <div
      className="subject-card bg-white border border-gray-200 rounded-[16px] p-4 hover:shadow-lg transition-all duration-300 hover:border-[#EF3F09]"
      data-name={subject.name}
    >
      <div className="mb-4 relative">
        {subject.imageUrl ? (
          <Image
            src={subject.imageUrl}
            alt={subject.name}
            width={400}
            height={200}
            unoptimized
            className="w-full h-32 object-cover rounded-[12px] mb-3"
          />
        ) : (
          <div className="w-full h-32 rounded-[12px] mb-3 bg-[#F7F7F7] border border-dashed border-[#DCDEDD] flex items-center justify-center">
            <GraduationCap className="w-8 h-8 text-gray-400" />
          </div>
        )}
        <span className="absolute bottom-2 right-2 text-[#0C1C3C] text-xs font-semibold bg-[#C5E151] px-2 py-1 rounded-lg shadow-lg">
          {subject.category}
        </span>
      </div>
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold mb-1">
          {subject.name}
        </h3>
        <p className="text-gray-500 text-sm font-normal mb-2">
          {description || "No description yet."}
        </p>
      </div>

      <div className="flex items-center gap-3 mb-4">
        {subject.teacher.avatarUrl ? (
          <Image
            src={subject.teacher.avatarUrl}
            alt={subject.teacher.name}
            width={32}
            height={32}
            unoptimized
            className="w-8 h-8 rounded-full object-cover"
          />
        ) : (
          <div className="w-8 h-8 rounded-full bg-[#E5E7EB] text-gray-600 text-xs font-semibold flex items-center justify-center">
            {teacherInitials || "NA"}
          </div>
        )}
        <div className="flex-1">
          <p className="text-brand-dark text-sm font-medium">
            {subject.teacher.name}
          </p>
          <p className="text-gray-500 text-xs">{subject.teacher.email}</p>
        </div>
      </div>

      {showDetails || showEdit || showDelete ? (
        <div className="flex items-center flex-wrap gap-2">
          {showDetails ? (
            <Link
              href={resolveSubjectHref(`${subject.id}/detail`)}
              className="border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 flex-1"
            >
              <Eye className="w-4 h-4 text-brand-dark" />
              <span className="text-brand-dark text-sm font-medium">
                Details
              </span>
            </Link>
          ) : null}

          {showEdit ? (
            <Link
              href={resolveSubjectHref(`${subject.id}/edit`)}
              className="border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 flex-1"
            >
              <Edit className="w-4 h-4 text-brand-dark" />
              <span className="text-brand-dark text-sm font-medium">Edit</span>
            </Link>
          ) : null}

          {showDelete ? (
            <button
              type="button"
              onClick={() => onDelete(subject)}
              className="cursor-pointer border border-[#DCDEDD] rounded-xl hover:border-red-300 focus:border-red-300 transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2 hover:bg-red-50 flex-1"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
              <span className="text-red-600 text-sm font-medium">Delete</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

const truncateText = (value: string, maxLength: number) => {
  const trimmed = value.trim();
  if (trimmed.length <= maxLength) return trimmed;
  return `${trimmed.slice(0, maxLength - 1)}...`;
};

const getInitials = (value: string) => {
  const parts = value.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};
