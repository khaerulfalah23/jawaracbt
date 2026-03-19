"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import { useTopicDetail } from "@/hooks/topics/useTopicDetail";
import { useTopicStatistics } from "@/hooks/topics/useTopicStatistics";
import { useDeleteTopic } from "@/hooks/topics/useDeleteTopic";
import {
  ChevronRight,
  Calculator,
  ArrowLeft,
  Edit,
  Trash2,
  BookOpen,
  ClipboardList,
  Users,
} from "lucide-react";

type TopicInfo = {
  id: string;
  name: string;
  about: string;
  photoUrl: string | null;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
};

type TopicDetailClientProps = {
  topicId?: string;
};

export function TopicDetailClient({ topicId }: TopicDetailClientProps) {
  const router = useRouter();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const { data, isLoading, isError, error } = useTopicDetail(topicId);
  const {
    data: statistics,
    isLoading: isStatsLoading,
    isError: isStatsError,
  } = useTopicStatistics(topicId);
  const { submit, isDeleting, toast, closeToast } = useDeleteTopic();

  const topicInfo: TopicInfo | null = data
    ? {
        id: data.id,
        name: data.name,
        about: data.about,
        photoUrl: data.photoUrl,
        status: "active",
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      }
    : null;

  const handleBack = () => {
    router.push("/dashboard/schools/topics");
  };

  const handleEdit = () => {
    const targetId = topicInfo?.id ?? topicId;
    if (!targetId) return;
    router.push(`/dashboard/schools/topics/${targetId}/edit`);
  };

  const handleDelete = () => {
    setIsDeleteOpen(true);
  };

  const handleDeleteConfirm = async () => {
    const targetId = topicInfo?.id ?? topicId;
    if (!targetId) return;
    const result = await submit(targetId);
    if (result?.success) {
      setIsDeleteOpen(false);
      router.push("/dashboard/schools/topics");
    }
  };

  const handleViewSubjects = () => {
    const targetId = topicInfo?.id ?? topicId;
    if (!targetId) return;
    router.push(`/dashboard/schools/topics/${targetId}/subjects`);
  };

  const handleViewExams = () => {
    const targetId = topicInfo?.id ?? topicId;
    if (!targetId) return;
    router.push(`/dashboard/schools/topics/${targetId}/exams`);
  };

  const handleViewStudents = () => {
    const targetId = topicInfo?.id ?? topicId;
    if (!targetId) return;
    router.push(`/dashboard/schools/topics/${targetId}/students`);
  };

  const stats = statistics ?? {
    relatedSubjects: 0,
    activeExams: 0,
    totalQuestions: 0,
    studentsEnrolled: 0,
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
      <DeleteConfirmModal
        isOpen={isDeleteOpen}
        teacherName={topicInfo?.name ?? "this topic"}
        entityLabel="Topic"
        confirmLabel="Delete Topic"
        isLoading={isDeleting}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
      />
      <div className="mx-auto w-full max-w-none">
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load topic detail."}
          </div>
        ) : null}
        {!isLoading && !isError && topicInfo ? (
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
                  href="/dashboard/schools/topics"
                  className="text-gray-500 hover:text-[#EF3F09] transition-colors duration-300"
                >
                  Topics
                </Link>
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="text-brand-dark font-medium">
                  Topic Details
                </span>
              </nav>
            </div>

            <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6 max-w-full lg:max-w-none">
              <div className="flex flex-col gap-4 pl-2 pr-2 md:flex-row md:items-center md:justify-between">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="w-16 h-16 sm:w-20 sm:h-[72px] relative flex items-center justify-center rounded-[26px] overflow-hidden shrink-0">
                    {topicInfo.photoUrl ? (
                      <Image
                        src={topicInfo.photoUrl}
                        alt={topicInfo.name}
                        width={80}
                        height={72}
                        sizes="(max-width: 640px) 64px, 80px"
                        className="w-full h-full object-cover"
                        unoptimized
                      />
                    ) : (
                      <>
                        <div className="w-full h-full absolute bg-[#C5E151] rounded-[26px]"></div>
                        <Calculator className="w-8 h-8 sm:w-10 sm:h-10 text-[#0C1C3C] relative z-10" />
                      </>
                    )}
                  </div>
                  <div>
                    <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
                      {topicInfo.name}
                    </h1>
                    <p className="text-brand-dark text-base font-normal">
                      View and manage topic information
                    </p>
                  </div>
                </div>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="cursor-pointer px-4 justify-center py-3 border border-[#DCDEDD] rounded-[12px] font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center gap-2"
                  >
                    <ArrowLeft className="w-4 h-4 text-[#0C1C3C]" />
                    <span className="text-[#0C1C3C]">Back</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleEdit}
                    className="cursor-pointer px-4 py-3 justify-center bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    <span className="w-20 h-auto">Edit Topic</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
              <div className="mb-4">
                <h3 className="text-brand-dark text-lg font-bold ml-5">
                  Topic Information
                </h3>
              </div>
              <div className="flex flex-col gap-4 lg:flex-row">
                <div className="bg-white rounded-[20px] px-6 py-6 w-full lg:flex-1 min-w-0">
                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      Topic Name
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-semibold">
                      {topicInfo.name}
                    </div>
                  </div>

                  <div className="mb-6">
                    <label className="block text-brand-dark text-sm font-semibold mb-2">
                      About Topic
                    </label>
                    <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal min-h-[120px]">
                      {topicInfo.about}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Created Date
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {topicInfo.createdAt}
                      </div>
                    </div>
                    <div>
                      <label className="block text-brand-dark text-sm font-semibold mb-2">
                        Updated at
                      </label>
                      <div className="w-full px-4 py-3 bg-gray-50 border border-[#DCDEDD] rounded-[16px] text-brand-dark font-normal">
                        {topicInfo.updatedAt}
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
                          Deleting this topic is permanent and cannot be undone.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleDelete}
                        className="cursor-pointer btn-secondary border border-red-300 rounded-[14px] hover:border-red-500 focus:border-red-500 transition-all duration-300 px-4 py-2 flex items-center gap-2 hover:bg-red-100"
                      >
                        <Trash2 className="w-4 h-4 text-red-600" />
                        <span className="text-red-600 text-sm font-semibold">
                          Delete Topic
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="w-full lg:w-[350px] space-y-4">
                  <div className="bg-white rounded-[20px] px-6 py-6">
                    <h4 className="text-brand-dark text-sm font-semibold mb-4">
                      Statistics
                    </h4>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600 text-sm">
                          Related Subjects
                        </span>
                        <span className="text-brand-dark text-sm font-semibold">
                          {stats.relatedSubjects}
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
                          Students Enrolled
                        </span>
                        <span className="text-brand-dark text-sm font-semibold">
                          {stats.studentsEnrolled}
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
                            {topicInfo.status === "active"
                              ? "Active"
                              : "Inactive"}
                          </p>
                        </div>
                      </div>
                      <div className="relative flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2">
                        <div className="flex size-[18px] rounded-full shadow-sm border-[5px] border-[#EF3F09] transition-all duration-300"></div>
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
                        onClick={handleViewSubjects}
                        className="w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <BookOpen className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Subjects
                        </span>
                      </button>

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
                        onClick={handleViewStudents}
                        className="w-full btn-secondary border border-[#DCDEDD] rounded-[12px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3 flex items-center gap-2"
                      >
                        <Users className="w-4 h-4 text-[#0C1C3C]" />
                        <span className="text-brand-dark text-sm font-medium">
                          View Students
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
