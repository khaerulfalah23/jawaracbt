"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import Toast from "@/components/modals/Toast";
import { useAssignStudentsToClassroom } from "@/hooks/classrooms/useAssignStudentsToClassroom";
import { useClassroomStudentAssignments } from "@/hooks/classrooms/useClassroomStudentAssignments";
import type { ClassroomStudentAssignment } from "@/types/classrooms";
import { ArrowLeft, ChevronRight, School, Search, Users } from "lucide-react";

type AssignStudentsToClassroomClientProps = {
  classroomId?: string;
};

export function AssignStudentsToClassroomClient({
  classroomId,
}: AssignStudentsToClassroomClientProps) {
  const { data, isLoading, isError, error } =
    useClassroomStudentAssignments(classroomId);

  return (
    <MotionSection as="main" className="main-content flex-1 p-5">
      <div className="mx-auto w-full max-w-none">
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load students."}
          </div>
        ) : null}
        {!isLoading && !isError && data ? (
          <AssignStudentsToClassroomContent
            key={data.classroomId}
            data={data}
            classroomId={classroomId}
          />
        ) : null}
      </div>
    </MotionSection>
  );
}

type AssignStudentsToClassroomContentProps = {
  data: {
    classroomId: string;
    classroomName: string;
    gradeLabel: string;
    students: ClassroomStudentAssignment[];
  };
  classroomId?: string;
};

function AssignStudentsToClassroomContent({
  data,
  classroomId,
}: AssignStudentsToClassroomContentProps) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [students, setStudents] = useState<ClassroomStudentAssignment[]>(
    () => data.students,
  );
  const { submit, isSubmitting, toast, closeToast } =
    useAssignStudentsToClassroom();

  const filteredStudents = useMemo(() => {
    if (!searchQuery.trim()) return students;
    const query = searchQuery.toLowerCase();
    return students.filter(
      (student) =>
        student.name.toLowerCase().includes(query) ||
        student.email.toLowerCase().includes(query),
    );
  }, [searchQuery, students]);

  const selectedCount = useMemo(
    () => students.filter((student) => student.isSelected).length,
    [students],
  );

  const handleBack = () => {
    const targetId = data.classroomId ?? classroomId;
    if (!targetId) return;
    router.push(`/dashboard/schools/classrooms/${targetId}/detail`);
  };

  const handleToggleStudent = (studentId: string) => {
    setStudents((prev) =>
      prev.map((student) =>
        student.id === studentId
          ? { ...student, isSelected: !student.isSelected }
          : student,
      ),
    );
  };

  const handleAssignStudents = async () => {
    const targetId = data.classroomId ?? classroomId;
    if (!targetId) return;

    const selectedStudents = students
      .filter((student) => student.isSelected)
      .map((student) => student.id);
    const result = await submit(targetId, selectedStudents);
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
            Assign Students
          </span>
        </nav>
      </div>

      <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
        <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="w-16 h-16 sm:w-20 sm:h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden shrink-0">
              <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
              <School className="w-8 h-8 sm:w-10 sm:h-10 text-[#0C1C3C] relative z-10" />
            </div>
            <div>
              <h1 className="text-brand-dark text-2xl sm:text-3xl font-extrabold mb-2">
                Assign Students
              </h1>
              <p className="text-brand-dark text-base font-normal">
                Select students to enroll in this classroom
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
            Student Assignment
          </h3>
        </div>
        <div className="bg-white rounded-[20px] px-4 sm:px-6 py-6 w-full">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6">
            <h3 className="text-brand-dark text-lg font-bold">
              Available Students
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
                placeholder="Search students..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[360px] sm:max-h-[460px] overflow-y-auto sm:pr-2 pt-4 sm:pl-4 pb-4">
            {filteredStudents.map((student) => (
              <div
                key={student.id}
                className={`group card flex flex-col w-full rounded-[12px] border border-[#DCDEDD] transition-all duration-300 ${
                  student.isSelected
                    ? "ring-2 ring-[#EF3F09] ring-offset-2"
                    : ""
                }`}
              >
                <div className="p-4 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex-shrink-0">
                    {student.photoUrl ? (
                      <Image
                        src={student.photoUrl}
                        alt={student.name}
                        width={64}
                        height={64}
                        unoptimized
                        className="w-16 h-16 rounded-[12px] object-cover"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-[12px] bg-[#F7F7F7] border border-dashed border-[#DCDEDD] flex items-center justify-center text-sm font-semibold text-gray-600">
                        {getInitials(student.name)}
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h5 className="text-brand-dark text-base font-semibold mb-1 truncate">
                      {student.name}
                    </h5>
                    <div className="flex items-center gap-2 text-gray-500 text-xs">
                      <Users className="w-3 h-3" />
                      <span className="truncate">{student.email}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStudent(student.id)}
                    aria-pressed={student.isSelected}
                    className="cursor-pointer relative flex items-center justify-center w-full sm:w-fit h-10 sm:h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2 hover:border-[#EF3F09] transition-all duration-300"
                  >
                    <div
                      className={`flex size-[18px] rounded-full shadow-sm border transition-all duration-300 ${
                        student.isSelected
                          ? "border-[5px] border-[#EF3F09]"
                          : "border border-[#DCDEDD]"
                      }`}
                    />
                    <p className="text-xs font-semibold">
                      {student.isSelected ? "Selected" : "Select"}
                    </p>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {filteredStudents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">
                {`No students found matching "${searchQuery}"`}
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
              {selectedCount} student{selectedCount !== 1 ? "s" : ""} selected
              for assignment to this classroom
            </p>
          </div>
          <button
            type="button"
            onClick={handleAssignStudents}
            disabled={isSubmitting}
            className="cursor-pointer w-full sm:w-auto px-6 py-3 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Assigning..." : "Assign Students"}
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
