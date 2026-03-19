"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import { useDeleteTeacher } from "@/hooks/users/teachers/useDeleteTeacher";
import { useTeacherDetail } from "@/hooks/users/teachers/useTeacherDetail";
import type {
  TeacherDetailInfo,
  TeacherDetailStats,
  TeacherSubjectSummary,
} from "@/types/users/teachers";
import {
  ArrowLeft,
  BarChart,
  BookOpen,
  Calendar,
  ChevronRight,
  Edit,
  FileText,
  GraduationCap,
  Mail,
  Star,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";

type TeacherDetailClientProps = {
  teacherId?: string;
};

export function TeacherDetailClient({ teacherId }: TeacherDetailClientProps) {
  const basePath = "/dashboard/users/teachers";
  const dashboardHref = "/dashboard/overview";
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { data, isLoading, isError, error } = useTeacherDetail(teacherId);
  const { submit, isDeleting, toast, closeToast } = useDeleteTeacher();

  const teacherInfo: TeacherDetailInfo | null = data?.info ?? null;
  const stats: TeacherDetailStats | null = data?.stats ?? null;
  const assignedSubjects: TeacherSubjectSummary[] = data?.subjects ?? [];
  const resolvedTeacherId = teacherInfo?.id ?? teacherId;
  const initials = useMemo(
    () => (teacherInfo ? getInitials(teacherInfo.fullName) : ""),
    [teacherInfo],
  );

  const handleBack = () => {
    router.push(basePath);
  };

  const handleEdit = () => {
    if (!resolvedTeacherId) return;
    router.push(`${basePath}/${resolvedTeacherId}/edit`);
  };

  const handleDelete = () => {
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!resolvedTeacherId) return;

    const result = await submit(resolvedTeacherId);
    if (result?.success) {
      setIsDeleteOpen(false);
      router.push(basePath);
    }
  };

  const handleViewSubjects = () => {
    console.log("View Assigned Subjects");
  };

  const handleViewSchedule = () => {
    console.log("View Class Schedule");
  };

  const handleViewPerformance = () => {
    console.log("View Student Performance");
  };

  const handleContactTeacher = () => {
    if (teacherInfo?.email) {
      window.location.href = `mailto:${teacherInfo.email}`;
    }
  };

  const handleGenerateReport = () => {
    console.log("Generate Report");
  };

  if (!teacherId) {
    return (
      <MotionSection as="main" className="flex-1 p-5">
        <div className="mx-auto w-full max-w-none">
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            Teacher ID is required to view this page.
          </div>
        </div>
      </MotionSection>
    );
  }

  return (
    <MotionSection as="main" className="flex-1 p-5">
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        teacherName={teacherInfo?.fullName ?? "this teacher"}
        isLoading={isDeleting}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
      <div className="mx-auto w-full max-w-none">
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load teacher detail."}
          </div>
        ) : null}
        {!isLoading && !isError && teacherInfo && stats ? (
          <>
            <div className="my-4">
              <nav className="flex flex-wrap items-center gap-2 text-sm">
                <Link
                  href={dashboardHref}
                  className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
                >
                  Dashboard
                </Link>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <Link
                  href={basePath}
                  className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
                >
                  Teachers
                </Link>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="text-brand-dark font-medium">
                  Detail Teacher
                </span>
              </nav>
            </div>

            <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
              <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="w-20 h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden">
                    <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[26px]" />
                    <UserCheck className="w-10 h-10 text-[#0C1C3C] relative z-10" />
                  </div>
                  <div>
                    <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                      {teacherInfo.fullName}
                    </h1>
                    <p className="text-brand-dark text-base font-normal">
                      View and manage teacher information
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="w-full sm:w-auto cursor-pointer px-4 py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#0C1C3C]" />
                    <span className="text-[#0C1C3C]">Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="w-full sm:w-auto cursor-pointer px-4 py-3 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center justify-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Edit Teacher
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 max-w-full lg:max-w-none">
              <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
                <div className="mb-4">
                  <h3 className="text-brand-dark text-lg font-bold ml-5">
                    Total Subjects
                  </h3>
                </div>
                <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
                        {stats.totalSubjects}
                      </p>
                      <p className="text-success text-sm font-medium">
                        Currently teaching
                      </p>
                    </div>
                    <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                      <div className="w-full h-full absolute bg-[#C5E151] rounded-[22px]" />
                      <GraduationCap className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
                <div className="mb-4">
                  <h3 className="text-brand-dark text-lg font-bold ml-5">
                    Active Classes
                  </h3>
                </div>
                <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
                        {stats.activeClasses}
                      </p>
                      <p className="text-success text-sm font-medium">
                        This semester
                      </p>
                    </div>
                    <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                      <div className="w-full h-full absolute bg-[#82D9D7] rounded-[22px]" />
                      <Users className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
                <div className="mb-4">
                  <h3 className="text-brand-dark text-lg font-bold ml-5">
                    Total Students
                  </h3>
                </div>
                <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
                        {stats.totalStudents}
                      </p>
                      <p className="text-success text-sm font-medium">
                        Across all classes
                      </p>
                    </div>
                    <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                      <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[22px]" />
                      <UserCheck className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
                <div className="mb-4">
                  <h3 className="text-brand-dark text-lg font-bold ml-5">
                    Average Rating
                  </h3>
                </div>
                <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
                        {stats.averageRating}
                      </p>
                      <p className="text-success text-sm font-medium">
                        Out of 5.0
                      </p>
                    </div>
                    <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                      <div className="w-full h-full absolute bg-[#C5E151] rounded-[22px]" />
                      <Star className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
              <div className="mb-4">
                <h3 className="text-brand-dark text-lg font-bold ml-5">
                  Teacher Information
                </h3>
              </div>
              <div className="flex flex-col gap-4 lg:flex-row">
                <div className="bg-white rounded-[20px] px-6 py-6 w-full lg:w-[calc(100%-370px)]">
                  <div className="mb-6 flex justify-center sm:justify-start">
                    {teacherInfo.photoUrl ? (
                      <Image
                        src={teacherInfo.photoUrl}
                        alt={teacherInfo.fullName}
                        width={150}
                        height={150}
                        className="w-[150px] h-[150px] rounded-full object-cover border-2 border-gray-300"
                      />
                    ) : (
                      <div className="w-[150px] h-[150px] rounded-full border-2 border-gray-300 bg-[#F7F7F7] flex items-center justify-center text-3xl font-semibold text-[#0F172A]">
                        {initials}
                      </div>
                    )}
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Full Name
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-semibold">
                      {teacherInfo.fullName}
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Email Address
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                      {teacherInfo.email}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Gender
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {teacherInfo.gender}
                      </div>
                    </div>
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Employment Status
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {teacherInfo.employmentStatus}
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Teaching Certification
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                      {teacherInfo.certification}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Hire Date
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {teacherInfo.hireDate}
                      </div>
                    </div>
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Updated at
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {teacherInfo.updatedAt}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 border border-red-200 bg-red-50 rounded-[20px] p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h4 className="text-red-700 text-sm font-semibold mb-1">
                          Danger Zone
                        </h4>
                        <p className="text-red-700/80 text-sm">
                          Deleting this teacher is permanent and cannot be
                          undone.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDelete}
                        disabled={isDeleting}
                        className="cursor-pointer btn-secondary border border-red-300 rounded-[14px] hover:border-red-500 focus:border-red-500 transition-all duration-300 px-4 py-2 flex items-center gap-2 hover:bg-red-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                        <span className="text-red-600 text-sm font-semibold">
                          {isDeleting ? "Deleting..." : "Delete Teacher"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-[350px] space-y-4">
                  <div className="bg-white rounded-[20px] px-6 py-6">
                    <h4 className="text-brand-dark text-sm font-semibold mb-4">
                      Assigned Subjects
                    </h4>
                    {assignedSubjects.length > 0 ? (
                      <div className="space-y-3">
                        {assignedSubjects.map((subject) => (
                          <div
                            key={subject.id}
                            className="p-3 bg-gray-50 border border-[#DCDEDD] rounded-[12px]"
                          >
                            <Image
                              src={
                                subject.imageUrl ?? "/background-primary.webp"
                              }
                              alt={subject.name}
                              width={400}
                              height={160}
                              className="w-full h-20 object-cover rounded-[8px] mb-2"
                            />
                            <h5 className="text-brand-dark text-sm font-semibold">
                              {subject.name}
                            </h5>
                            <p className="text-gray-600 text-xs">
                              {subject.totalExams} total exams
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                          <BookOpen className="w-8 h-8 text-gray-400" />
                        </div>
                        <p className="text-gray-500 text-sm font-medium mb-1">
                          No subjects assigned
                        </p>
                        <p className="text-gray-400 text-xs">
                          This teacher has not been assigned to any subjects
                          yet.
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="bg-white rounded-[20px] px-6 py-6">
                    <h4 className="text-brand-dark text-sm font-semibold mb-4">
                      Quick Actions
                    </h4>
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={handleViewSubjects}
                        className="cursor-pointer w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <GraduationCap className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Assigned Subjects
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleViewSchedule}
                        className="cursor-pointer w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <Calendar className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Class Schedule
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleViewPerformance}
                        className="cursor-pointer w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <BarChart className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          Student Performance
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleContactTeacher}
                        className="cursor-pointer w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <Mail className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          Contact Teacher
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleGenerateReport}
                        className="cursor-pointer w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <FileText className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          Generate Report
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </MotionSection>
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
