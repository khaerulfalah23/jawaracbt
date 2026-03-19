"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import { useDeleteSubject } from "@/hooks/subjects/useDeleteSubject";
import { useSubjectDetail } from "@/hooks/subjects/useSubjectDetail";
import { useSubjectStatistics } from "@/hooks/subjects/useSubjectStatistics";
import {
  ArrowLeft,
  Calculator,
  ChevronRight,
  ClipboardList,
  Edit,
  GraduationCap,
  HelpCircle,
  Trash2,
  UserCheck,
  Users,
} from "lucide-react";

type SubjectInfo = {
  id: string;
  name: string;
  tagline: string;
  about: string;
  photoUrl: string | null;
  topicId: string | null;
  topicName: string;
  topicPhotoUrl: string | null;
  teacherId: string | null;
  teacherName: string;
  teacherEmail: string;
  teacherPhotoUrl: string | null;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
};

type SubjectDetailClientProps = {
  subjectId?: string;
  basePath?: string;
  dashboardHref?: string;
  teacherProfileBasePath?: string;
  showDangerZone?: boolean;
};

export function SubjectDetailClient({
  subjectId,
  basePath = "/dashboard/schools/subjects",
  dashboardHref = "/dashboard/overview",
  teacherProfileBasePath = "/dashboard/users/teachers",
  showDangerZone = true,
}: SubjectDetailClientProps) {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { data, isLoading, isError, error } = useSubjectDetail(subjectId);
  const {
    data: statistics,
    isLoading: isStatsLoading,
    isError: isStatsError,
  } = useSubjectStatistics(subjectId);
  const { submit, isDeleting, toast, closeToast } = useDeleteSubject();
  const resolveSubjectHref = (suffix: string) => {
    const trimmed = basePath.replace(/\/$/, "");
    return `${trimmed}${suffix.startsWith("/") ? suffix : `/${suffix}`}`;
  };

  const subjectInfo = useMemo<SubjectInfo | null>(() => {
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      tagline: data.tagline,
      about: data.about,
      photoUrl: data.photoUrl,
      topicId: data.topic?.id ?? null,
      topicName: data.topic?.name ?? "Unassigned",
      topicPhotoUrl: data.topic?.photoUrl ?? null,
      teacherId: data.teacher?.id ?? null,
      teacherName: data.teacher?.name ?? "Unassigned",
      teacherEmail: data.teacher?.email ?? "-",
      teacherPhotoUrl: data.teacher?.avatarUrl ?? null,
      status: data.teacher?.id ? "active" : "inactive",
      createdAt: data.createdAt ?? "Not set",
      updatedAt: data.updatedAt ?? "Not set",
    };
  }, [data]);

  const teacherInitials = useMemo(
    () => (subjectInfo ? getInitials(subjectInfo.teacherName) : ""),
    [subjectInfo],
  );
  const resolvedSubjectId = subjectInfo?.id ?? subjectId;

  const stats = statistics ?? {
    totalExams: 0,
    activeExams: 0,
    totalQuestions: 0,
    enrolledStudents: 0,
    averageScore: 0,
  };

  const averageScoreLabel = Number.isFinite(stats.averageScore)
    ? `${stats.averageScore % 1 === 0 ? stats.averageScore.toFixed(0) : stats.averageScore.toFixed(1)}%`
    : "0%";

  const handleBack = () => {
    router.push(basePath);
  };

  const handleEdit = () => {
    if (!resolvedSubjectId) return;
    router.push(resolveSubjectHref(`${resolvedSubjectId}/edit`));
  };

  const handleDelete = () => {
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!resolvedSubjectId) return;
    const result = await submit(resolvedSubjectId);
    if (result?.success) {
      setIsDeleteOpen(false);
      router.push(basePath);
    }
  };

  const handleViewExams = () => {
    if (!resolvedSubjectId) return;
    router.push(resolveSubjectHref(`${resolvedSubjectId}/exams`));
  };

  const handleViewQuestions = () => {
    if (!resolvedSubjectId) return;
    router.push(resolveSubjectHref(`${resolvedSubjectId}/questions`));
  };

  const handleViewStudents = () => {
    if (!resolvedSubjectId) return;
    router.push(resolveSubjectHref(`${resolvedSubjectId}/students`));
  };

  const handleViewTeacherProfile = () => {
    if (!subjectInfo?.teacherId) return;
    const trimmed = teacherProfileBasePath.replace(/\/$/, "");
    router.push(`${trimmed}/${subjectInfo.teacherId}/detail`);
  };

  return (
    <MotionSection as="main" className="main-content flex-1 p-5">
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      {showDangerZone ? (
        <DeleteConfirmModal
          isOpen={isDeleteOpen}
          teacherName={subjectInfo?.name ?? "this subject"}
          entityLabel="Subject"
          confirmLabel="Delete Subject"
          isLoading={isDeleting}
          onClose={() => setIsDeleteOpen(false)}
          onConfirm={handleDeleteConfirm}
        />
      ) : null}
      <div className="mx-auto w-full max-w-none">
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load subject detail."}
          </div>
        ) : null}
        {!isLoading && !isError && subjectInfo ? (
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
                  Subjects
                </Link>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="text-brand-dark font-medium">
                  Subject Details
                </span>
              </nav>
            </div>

            <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
              <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden shrink-0">
                    {subjectInfo.photoUrl ? (
                      <Image
                        src={subjectInfo.photoUrl}
                        alt={subjectInfo.name}
                        width={80}
                        height={72}
                        sizes="(max-width: 640px) 64px, 80px"
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <>
                        <div className="w-full h-full absolute bg-[#82D9D7] rounded-[26px]" />
                        <GraduationCap className="w-8 h-8 sm:w-10 sm:h-10 text-[#0C1C3C] relative z-10" />
                      </>
                    )}
                  </div>
                  <div>
                    <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                      {subjectInfo.name}
                    </h1>
                    <p className="text-brand-dark text-base font-normal">
                      View and manage subject information
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="w-full sm:w-auto cursor-pointer px-4 justify-center py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#0C1C3C]" />
                    <span className="text-[#0C1C3C]">Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="w-full sm:w-auto cursor-pointer px-4 py-3 justify-center bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    <span>Edit Subject</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
              <div className="mb-4">
                <h3 className="text-brand-dark text-lg font-bold ml-5">
                  Subject Information
                </h3>
              </div>
              <div className="flex flex-col gap-4 lg:flex-row">
                <div className="bg-white rounded-[20px] px-6 py-6 w-full lg:flex-1 min-w-0">
                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Subject Name
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-semibold">
                      {subjectInfo.name}
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Tagline
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                      {subjectInfo.tagline || "No tagline added."}
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      About Subject
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal min-h-[120px]">
                      {subjectInfo.about || "No description yet."}
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Assigned Topic
                    </label>
                    <div className="p-4 bg-gray-50 border border-[#DCDEDD] rounded-[16px]">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 relative flex items-center justify-center rounded-[12px] overflow-hidden shrink-0">
                          {subjectInfo.topicPhotoUrl ? (
                            <Image
                              src={subjectInfo.topicPhotoUrl}
                              alt={subjectInfo.topicName}
                              width={48}
                              height={48}
                              className="w-full h-full object-cover"
                              unoptimized
                            />
                          ) : (
                            <>
                              <div className="w-full h-full absolute bg-[#C5E151] rounded-[12px]" />
                              <Calculator className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                            </>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="text-brand-dark text-base font-semibold truncate">
                            {subjectInfo.topicName}
                          </h4>
                          <p className="text-gray-600 text-sm">
                            {subjectInfo.topicId
                              ? "Assigned topic"
                              : "No topic assigned"}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Assigned Teacher
                    </label>
                    <div className="p-4 bg-gray-50 border border-[#DCDEDD] rounded-[16px]">
                      <div className="flex items-center gap-3">
                        {subjectInfo.teacherPhotoUrl ? (
                          <Image
                            src={subjectInfo.teacherPhotoUrl}
                            alt={subjectInfo.teacherName}
                            width={48}
                            height={48}
                            className="w-12 h-12 rounded-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-full bg-[#E5E7EB] text-gray-600 text-sm font-semibold flex items-center justify-center">
                            {teacherInitials || "NA"}
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <h4 className="text-brand-dark text-base font-semibold truncate">
                            {subjectInfo.teacherName}
                          </h4>
                          <p className="text-gray-600 text-sm truncate">
                            {subjectInfo.teacherEmail}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Created Date
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {subjectInfo.createdAt}
                      </div>
                    </div>
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Updated at
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {subjectInfo.updatedAt}
                      </div>
                    </div>
                  </div>

                  {showDangerZone ? (
                    <div className="mt-6 border border-red-200 bg-red-50 rounded-[20px] p-5">
                      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                          <h4 className="text-red-700 text-sm font-semibold mb-1">
                            Danger Zone
                          </h4>
                          <p className="text-red-700/80 text-sm">
                            Deleting this subject is permanent and cannot be
                            undone.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleDelete}
                          className="cursor-pointer btn-secondary border border-red-300 rounded-[14px] hover:border-red-500 focus:border-red-500 transition-all duration-300 px-4 py-2 flex items-center gap-2 hover:bg-red-100"
                        >
                          <Trash2 className="w-4 h-4 text-red-600" />
                          <span className="text-red-600 text-sm font-semibold">
                            Delete Subject
                          </span>
                        </button>
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="w-full lg:w-[350px] space-y-4">
                  <div className="bg-white rounded-[20px] px-6 py-6">
                    <h4 className="text-brand-dark text-sm font-semibold mb-4">
                      Statistics
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 text-sm">
                          Total Exams
                        </span>
                        <span className="text-brand-dark text-sm font-semibold">
                          {stats.totalExams}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 text-sm">
                          Active Exams
                        </span>
                        <span className="text-brand-dark text-sm font-semibold">
                          {stats.activeExams}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 text-sm">
                          Total Questions
                        </span>
                        <span className="text-brand-dark text-sm font-semibold">
                          {stats.totalQuestions}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 text-sm">
                          Enrolled Students
                        </span>
                        <span className="text-brand-dark text-sm font-semibold">
                          {stats.enrolledStudents}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 text-sm">
                          Average Score
                        </span>
                        <span className="text-brand-dark text-sm font-semibold">
                          {averageScoreLabel}
                        </span>
                      </div>
                      {isStatsError ? (
                        <p className="text-xs text-red-600">
                          Failed to load statistics.
                        </p>
                      ) : null}
                      {isStatsLoading ? (
                        <p className="text-xs text-gray-500">
                          Loading statistics...
                        </p>
                      ) : null}
                    </div>
                  </div>

                  <div className="bg-white rounded-[20px] px-6 py-6">
                    <h4 className="text-brand-dark text-sm font-semibold mb-4">
                      Status
                    </h4>
                    <div className="group card flex items-center justify-between w-full min-h-[60px] rounded-[16px] border border-[#DCDEDD] p-4 ring-2 ring-[#EF3F09] ring-offset-2">
                      <div className="flex items-center gap-3">
                        <div className="flex flex-col">
                          <p className="text-brand-dark text-base font-semibold">
                            {subjectInfo.status === "active"
                              ? "Active"
                              : "Inactive"}
                          </p>
                        </div>
                      </div>
                      <div className="relative flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2">
                        <div className="flex size-[18px] rounded-full shadow-sm border-[5px] border-[#EF3F09] transition-all duration-300" />
                        <p className="text-xs font-semibold">Selected</p>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-[20px] px-6 py-6">
                    <h4 className="text-brand-dark text-sm font-semibold mb-4">
                      Quick Actions
                    </h4>
                    <div className="space-y-3">
                      <button
                        type="button"
                        onClick={handleViewExams}
                        className="w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <ClipboardList className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Exams
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleViewQuestions}
                        className="w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <HelpCircle className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Questions
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleViewStudents}
                        className="w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <Users className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Students
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={handleViewTeacherProfile}
                        disabled={!subjectInfo.teacherId}
                        className="w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                      >
                        <UserCheck className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Teacher Profile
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

const getInitials = (value: string) => {
  const parts = value.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};
