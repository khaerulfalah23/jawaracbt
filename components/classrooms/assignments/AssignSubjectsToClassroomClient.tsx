"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import Toast from "@/components/modals/Toast";
import { useAssignSubjectsToClassroom } from "@/hooks/classrooms/useAssignSubjectsToClassroom";
import { useClassroomSubjectAssignments } from "@/hooks/classrooms/useClassroomSubjectAssignments";
import type { ClassroomSubjectAssignment } from "@/types/classrooms";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  School,
  Search,
} from "lucide-react";

type AssignSubjectsToClassroomClientProps = {
  classroomId?: string;
};

export function AssignSubjectsToClassroomClient({
  classroomId,
}: AssignSubjectsToClassroomClientProps) {
  const { data, isLoading, isError, error } =
    useClassroomSubjectAssignments(classroomId);

  return (
    <MotionSection as="main" className="main-content flex-1 p-5">
      <div className="mx-auto w-full max-w-none">
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load subjects."}
          </div>
        ) : null}
        {!isLoading && !isError && data ? (
          <AssignSubjectsToClassroomContent
            key={data.classroomId}
            data={data}
            classroomId={classroomId}
          />
        ) : null}
      </div>
    </MotionSection>
  );
}

type AssignSubjectsToClassroomContentProps = {
  data: {
    classroomId: string;
    classroomName: string;
    gradeLabel: string;
    subjects: ClassroomSubjectAssignment[];
  };
  classroomId?: string;
};

function AssignSubjectsToClassroomContent({
  data,
  classroomId,
}: AssignSubjectsToClassroomContentProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [subjects, setSubjects] = useState<ClassroomSubjectAssignment[]>(
    () => data.subjects,
  );
  const { submit, isSubmitting, toast, closeToast } =
    useAssignSubjectsToClassroom();

  const filteredSubjects = useMemo(() => {
    if (!searchQuery.trim()) return subjects;
    const query = searchQuery.toLowerCase();
    return subjects.filter(
      (subject) =>
        subject.name.toLowerCase().includes(query) ||
        subject.category.toLowerCase().includes(query) ||
        subject.teacherName.toLowerCase().includes(query),
    );
  }, [searchQuery, subjects]);

  const selectedCount = useMemo(
    () => subjects.filter((subject) => subject.isSelected).length,
    [subjects],
  );

  const handleBack = () => {
    const targetId = data.classroomId ?? classroomId;
    if (!targetId) return;
    router.push(`/dashboard/schools/classrooms/${targetId}/detail`);
  };

  const handleToggleSubject = (subjectId: string) => {
    setSubjects((prev) =>
      prev.map((subject) =>
        subject.id === subjectId
          ? { ...subject, isSelected: !subject.isSelected }
          : subject,
      ),
    );
  };

  const handleAssignSubjects = async () => {
    const targetId = data.classroomId ?? classroomId;
    if (!targetId) return;

    const selectedSubjects = subjects
      .filter((subject) => subject.isSelected)
      .map((subject) => subject.id);
    const result = await submit(targetId, selectedSubjects);
    if (result?.success) {
      router.push(`/dashboard/schools/classrooms/${targetId}/detail`);
    }
  };

  return (
    <>
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <div className="my-4">
        <nav className="flex flex-nowrap items-center gap-2 text-sm overflow-x-auto whitespace-nowrap -mx-1 px-1 pb-1">
          <Link
            href="/dashboard/overview"
            className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300 shrink-0"
          >
            Dashboard
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
          <Link
            href="/dashboard/schools/classrooms"
            className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300 shrink-0"
          >
            Classrooms
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
          <Link
            href={`/dashboard/schools/classrooms/${data.classroomId}/detail`}
            className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300 shrink-0"
          >
            Classroom Details
          </Link>
          <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
          <span className="text-brand-dark font-medium shrink-0">
            Assign Subjects
          </span>
        </nav>
      </div>

      <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
        <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="w-16 h-16 sm:w-20 sm:h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden shrink-0">
              <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[26px]" />
              <School className="w-8 h-8 sm:w-10 sm:h-10 text-[#0C1C3C] relative z-10" />
            </div>
            <div>
              <h1 className="text-brand-dark text-2xl sm:text-3xl font-extrabold mb-2">
                Assign Subjects
              </h1>
              <p className="text-brand-dark text-base font-normal">
                Select subjects to assign to this classroom
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleBack}
            className="cursor-pointer w-full sm:w-auto px-4 py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4 text-[#0C1C3C]" />
            <span className="text-[#0C1C3C]">Back</span>
          </button>
        </div>
      </div>

      <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-6 max-w-full lg:max-w-none">
        <div className="mb-4">
          <h3 className="text-brand-dark text-lg font-bold ml-5">
            Subject Assignment
          </h3>
        </div>
        <div className="bg-white rounded-[20px] px-4 sm:px-6 py-6 w-full">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
            <h3 className="text-brand-dark text-lg font-bold">
              Available Subjects
            </h3>
            <div className="flex-1 relative w-full sm:max-w-md">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-[#DCDEDD] rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
                placeholder="Search subjects..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[360px] sm:max-h-[460px] overflow-y-auto sm:pr-2 pt-4 sm:pl-4 pb-4">
            {filteredSubjects.map((subject) => (
              <div
                key={subject.id}
                className={`group card flex flex-col w-full rounded-[12px] border border-[#DCDEDD] transition-all duration-300 ${
                  subject.isSelected
                    ? "ring-2 ring-[#EF3F09] ring-offset-2"
                    : ""
                }`}
              >
                <div className="p-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex-shrink-0">
                    {subject.imageUrl ? (
                      <Image
                        src={subject.imageUrl}
                        alt={subject.name}
                        width={112}
                        height={80}
                        unoptimized
                        className="w-full sm:w-28 h-36 sm:h-20 object-cover rounded-[8px]"
                      />
                    ) : (
                      <div className="w-full sm:w-28 h-36 sm:h-20 rounded-[8px] bg-[#F7F7F7] border border-dashed border-[#DCDEDD] flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-gray-400" />
                      </div>
                    )}
                    <span className="absolute bottom-2 left-1 text-[#0C1C3C] text-xs font-semibold bg-[#C5E151] px-1 py-0.5 rounded shadow-lg">
                      {subject.category}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-brand-dark text-base font-semibold mb-3 break-words">
                      {subject.name}
                    </h5>
                    <div className="flex items-center gap-2">
                      {subject.teacherPhotoUrl ? (
                        <Image
                          src={subject.teacherPhotoUrl}
                          alt={subject.teacherName}
                          width={24}
                          height={24}
                          unoptimized
                          className="w-6 h-6 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-6 h-6 rounded-full bg-[#E5E7EB] text-gray-600 text-[10px] font-semibold flex items-center justify-center">
                          {getInitials(subject.teacherName)}
                        </div>
                      )}
                      <span className="text-gray-500 text-xs truncate">
                        {subject.teacherName}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleSubject(subject.id)}
                    aria-pressed={subject.isSelected}
                    className="cursor-pointer relative flex items-center justify-center w-full sm:w-fit h-10 sm:h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2 hover:border-[#EF3F09] transition-all duration-300"
                  >
                    <div
                      className={`flex size-[18px] rounded-full shadow-sm border transition-all duration-300 ${
                        subject.isSelected
                          ? "border-[5px] border-[#EF3F09]"
                          : "border border-[#DCDEDD]"
                      }`}
                    />
                    <p className="text-xs font-semibold">
                      {subject.isSelected ? "Selected" : "Select"}
                    </p>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredSubjects.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {`No subjects found matching "${searchQuery}"`}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      <div className="bg-white rounded-[20px] pt-4 pb-6 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between px-4 sm:px-6">
          <div>
            <h4 className="text-brand-dark text-lg font-bold mb-1">
              Assignment Summary
            </h4>
            <p className="text-gray-600 text-sm">
              {selectedCount} subject{selectedCount !== 1 ? "s" : ""} selected
              for assignment to this classroom
            </p>
          </div>
          <button
            type="button"
            onClick={handleAssignSubjects}
            disabled={isSubmitting}
            className="cursor-pointer w-full sm:w-auto px-6 py-3 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Assigning..." : "Assign Subjects"}
          </button>
        </div>
      </div>
    </>
  );
}

const getInitials = (value: string) => {
  const parts = value.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "NA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};
