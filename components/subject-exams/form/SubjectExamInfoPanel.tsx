"use client";

import Image from "next/image";
import type { SubjectDetail } from "@/types/subjects";
import { ClipboardList, User } from "lucide-react";

type SubjectExamInfoPanelProps = {
  className?: string;
  subject?: SubjectDetail | null;
  isLoading?: boolean;
  errorMessage?: string | null;
};

export function SubjectExamInfoPanel({
  className,
  subject,
  isLoading,
  errorMessage,
}: SubjectExamInfoPanelProps) {
  const subjectName = subject?.name ?? "Untitled Subject";
  const topicName = subject?.topic?.name ?? "No topic assigned";
  const teacherName = subject?.teacher?.name ?? "Unassigned";
  const teacherAvatar = subject?.teacher?.avatarUrl ?? null;

  return (
    <div className={className}>
      <h4 className="text-brand-dark text-sm font-semibold mb-4">
        Subject Information
      </h4>

      {isLoading ? (
        <p className="text-sm text-gray-500">Loading subject details...</p>
      ) : null}

      {!isLoading && errorMessage ? (
        <p className="text-sm text-red-600">{errorMessage}</p>
      ) : null}

      {!isLoading && !errorMessage ? (
        <>
          <div className="mb-4">
            {subject?.photoUrl ? (
              <Image
                src={subject.photoUrl}
                alt={subjectName}
                width={320}
                height={128}
                unoptimized
                className="w-full h-32 object-cover rounded-[12px] mb-3"
              />
            ) : (
              <div className="w-full h-32 rounded-[12px] mb-3 border border-dashed border-[#DCDEDD] flex items-center justify-center">
                <ClipboardList className="w-6 h-6 text-gray-400" />
              </div>
            )}
            <h5 className="text-brand-dark text-base font-semibold">
              {subjectName}
            </h5>
            <p className="text-gray-500 text-sm mb-2">{topicName}</p>
          </div>

          <div className="border-t border-gray-200 pt-4">
            <div className="flex items-center gap-3">
              {teacherAvatar ? (
                <Image
                  src={teacherAvatar}
                  alt={teacherName}
                  width={40}
                  height={40}
                  unoptimized
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
                  <User className="w-5 h-5 text-gray-400" />
                </div>
              )}
              <div className="flex-1">
                <p className="text-brand-dark text-sm font-semibold">
                  {teacherName}
                </p>
                <p className="text-gray-500 text-xs">Subject Teacher</p>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}
