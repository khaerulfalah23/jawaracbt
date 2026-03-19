"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import BannerHeader from "@/components/dashboard/shared/BannerHeader";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import { ClassroomCard } from "@/components/classrooms/list/ClassroomCard";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import CardSkeleton from "@/components/ui/CardSkeleton";
import FilterMenu from "@/components/ui/Filter";
import Pagination from "@/components/ui/Pagination";
import { useDeleteClassroom } from "@/hooks/classrooms/useDeleteClassroom";
import { useClassrooms } from "@/hooks/classrooms/useClassrooms";
import { useClassroomsView } from "@/hooks/classrooms/useClassroomsView";
import type { ClassroomListItem, ClassroomsStats } from "@/types/classrooms";
import { Building, Clock, Plus, Search, UserCheck, Users } from "lucide-react";

const ITEMS_PER_PAGE = 9;

type ClassroomStat = {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
};

type ClassroomsClientProps = {
  title?: string;
  description?: string;
  showStats?: boolean;
  showCreate?: boolean;
  showDelete?: boolean;
  manageVariant?: "manage" | "view";
  basePath?: string;
  studentId?: string;
  teacherId?: string;
};

export function ClassroomsClient({
  title = "Classroom Management",
  description = "Manage classrooms, student enrollment, and academic organization across your institution",
  showStats = true,
  showCreate = true,
  showDelete = true,
  manageVariant = "manage",
  basePath = "/dashboard/schools/classrooms",
  studentId,
  teacherId,
}: ClassroomsClientProps) {
  const [deleteTarget, setDeleteTarget] = useState<ClassroomListItem | null>(
    null,
  );
  const { data, isLoading, isError, error } = useClassrooms(
    studentId ? { studentId } : teacherId ? { teacherId } : undefined,
  );
  const { submit, isDeleting, toast, closeToast } = useDeleteClassroom();
  const classrooms = useMemo(() => data?.classrooms ?? [], [data?.classrooms]);
  const stats = useMemo(
    () => (showStats ? buildStats(data?.stats) : []),
    [data?.stats, showStats],
  );
  const {
    searchQuery,
    gradeFilter,
    gradeOptions,
    currentPage,
    totalPages,
    pagedClassrooms,
    totalItems,
    handleSearchChange,
    handleGradeChange,
    resetFilters,
    setCurrentPage,
  } = useClassroomsView(classrooms, ITEMS_PER_PAGE);

  const handleDelete = (classroom: ClassroomListItem) => {
    setDeleteTarget(classroom);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    const result = await submit(deleteTarget.id);
    if (result?.success) {
      setDeleteTarget(null);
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
      <DeleteConfirmModal
        isOpen={Boolean(deleteTarget)}
        teacherName={deleteTarget?.name ?? ""}
        entityLabel="Classroom"
        confirmLabel="Delete Classroom"
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
      <BannerHeader />

      <MotionSection as="main" className="main-content flex-1 p-5">
        <ClassroomsHeader title={title} description={description} />
        {showStats ? <ClassroomsStatsGrid stats={stats} /> : null}
        <ClassroomsSearch query={searchQuery} onChange={handleSearchChange} />
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load classrooms."}
          </div>
        ) : (
          <ClassroomsList
            classrooms={pagedClassrooms}
            totalItems={totalItems}
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            onDelete={handleDelete}
            isLoading={isLoading}
            showCreate={showCreate}
            showDelete={showDelete}
            manageVariant={manageVariant}
            basePath={basePath}
            gradeFilter={gradeFilter}
            gradeOptions={gradeOptions}
            onGradeChange={handleGradeChange}
            onResetFilters={resetFilters}
          />
        )}
      </MotionSection>
    </>
  );
}

function ClassroomsHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="bg-white rounded-[20px] mb-6 pt-6 pb-6">
      <div className="pl-2 pr-2">
        <div>
          <h1 className="text-brand-dark text-3xl font-extrabold mb-2">
            {title}
          </h1>
          <p className="text-brand-dark text-base font-normal">{description}</p>
        </div>
      </div>
    </div>
  );
}

function ClassroomsStatsGrid({ stats }: { stats: ClassroomStat[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <ClassroomsStatCard key={stat.title} stat={stat} />
      ))}
    </div>
  );
}

function ClassroomsStatCard({ stat }: { stat: ClassroomStat }) {
  const Icon = stat.icon;

  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold ml-5">{stat.title}</h3>
      </div>
      <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
              {stat.value}
            </p>
            <p className="text-success text-sm font-medium">{stat.subtitle}</p>
          </div>
          <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
            <div
              className={`w-full h-full absolute ${stat.iconBg} rounded-[22px]`}
            />
            <Icon className="w-6 h-6 text-[#0C1C3C] relative z-10" />
          </div>
        </div>
      </div>
    </div>
  );
}

function ClassroomsSearch({
  query,
  onChange,
}: {
  query: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="bg-white rounded-[20px] mb-6">
      <div className="flex items-center gap-3 p-4">
        <div className="flex-1 relative">
          <label htmlFor="classrooms-search" className="sr-only">
            Search classrooms
          </label>
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            id="classrooms-search"
            value={query}
            onChange={(event) => onChange(event.target.value)}
            className="w-full pl-12 pr-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
            placeholder="Search classrooms by name or grade..."
          />
        </div>
      </div>
    </div>
  );
}

function ClassroomsList({
  classrooms,
  totalItems,
  currentPage,
  totalPages,
  onPageChange,
  onDelete,
  isLoading,
  showCreate,
  showDelete,
  manageVariant,
  basePath,
  gradeFilter,
  gradeOptions,
  onGradeChange,
  onResetFilters,
}: {
  classrooms: ClassroomListItem[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onDelete: (classroom: ClassroomListItem) => void;
  isLoading: boolean;
  showCreate: boolean;
  showDelete: boolean;
  manageVariant: "manage" | "view";
  basePath: string;
  gradeFilter: string;
  gradeOptions: Array<{ value: string; label: string }>;
  onGradeChange: (value: string) => void;
  onResetFilters: () => void;
}) {
  const skeletonCount = ITEMS_PER_PAGE;

  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2 mb-6">
      <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-brand-dark text-lg font-bold ml-5">
          All Classrooms
        </h3>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:mr-2 w-full sm:w-auto">
          <FilterMenu
            title="Grade Level"
            buttonLabel={"Filter"}
            onReset={onResetFilters}
          >
            <div className="space-y-2">
              <label
                htmlFor="classroom-grade-filter"
                className="text-xs font-semibold text-gray-600"
              >
                Grade
              </label>
              <select
                id="classroom-grade-filter"
                value={gradeFilter}
                onChange={(event) => onGradeChange(event.target.value)}
                className="w-full rounded-[12px] border border-[#DCDEDD] px-3 py-2 text-sm text-[#0F172A] focus:border-[#EF3F09] focus:outline-none"
              >
                {gradeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </FilterMenu>
          {showCreate ? (
            <Link
              href={`${basePath}/add-classroom`}
              className="btn-secondary text-sm px-4 py-2 rounded-lg hover:brightness-110 transition-all duration-300 blue-gradient blue-btn-shadow flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-white" />
              <span className="text-brand-white text-sm font-semibold">
                Add New
              </span>
            </Link>
          ) : null}
        </div>
      </div>

      <div className="bg-white rounded-[20px] px-4 pt-6 pb-4">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {Array.from({ length: skeletonCount }).map((_, index) => (
              <CardSkeleton key={`classroom-skeleton-${index}`} />
            ))}
          </div>
        ) : classrooms.length > 0 ? (
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6"
            id="classrooms-container"
          >
            {classrooms.map((classroom) => (
              <ClassroomCard
                key={classroom.id}
                classroom={classroom}
                onDelete={onDelete}
                showDelete={showDelete}
                manageVariant={manageVariant}
                basePath={basePath}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">
              No classrooms found matching your search.
            </p>
          </div>
        )}

        {totalItems > 0 ? (
          <Pagination
            total={totalItems}
            pageIndex={currentPage - 1}
            pageSize={ITEMS_PER_PAGE}
            pageCount={totalPages}
            canPreviousPage={currentPage > 1}
            canNextPage={currentPage < totalPages}
            onPrevious={() => onPageChange(currentPage - 1)}
            onNext={() => onPageChange(currentPage + 1)}
            onPageChange={(pageIndex) => onPageChange(pageIndex + 1)}
          />
        ) : null}
      </div>
    </div>
  );
}

const buildStats = (stats?: ClassroomsStats): ClassroomStat[] => {
  const totalClassrooms = stats?.totalClassrooms ?? 0;
  const activeClassrooms = stats?.activeClassrooms ?? 0;
  const totalStudents = stats?.totalStudents ?? 0;
  const recentClassrooms = stats?.recentClassrooms ?? 0;

  return [
    {
      title: "Total Classrooms",
      value: totalClassrooms.toLocaleString(),
      subtitle: `+${recentClassrooms} this month`,
      icon: Building,
      iconBg: "bg-[#C5E151]",
    },
    {
      title: "Active Classrooms",
      value: activeClassrooms.toLocaleString(),
      subtitle: "Currently in use",
      icon: Users,
      iconBg: "bg-[#82D9D7]",
    },
    {
      title: "Total Students",
      value: totalStudents.toLocaleString(),
      subtitle: "Across all classrooms",
      icon: UserCheck,
      iconBg: "bg-[#FAAC7B]",
    },
    {
      title: "Recent Classrooms",
      value: recentClassrooms.toLocaleString(),
      subtitle: "Added this semester",
      icon: Clock,
      iconBg: "bg-[#C5E151]",
    },
  ];
};
