"use client";

import { useEffect, useMemo, useState } from "react";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import BannerHeader from "@/components/dashboard/shared/BannerHeader";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import HeaderContentDashboard from "@/components/ui/HeaderContentDashboard";
import { useDeleteTeacher } from "@/hooks/users/teachers/useDeleteTeacher";
import { useTeachers } from "@/hooks/users/teachers/useTeachers";
import { useTeacherStats } from "@/hooks/users/teachers/useTeacherStats";
import { useTeachersTable } from "@/hooks/users/teachers/useTeachersTable";
import type { TeacherListItem } from "@/types/users/teachers";
import {
  buildTeacherStats,
  TeachersStatsGrid,
} from "@/components/teachers/list/TeachersStatsGrid";
import { TeachersSearch } from "@/components/teachers/list/TeachersSearch";
import { TeachersList } from "@/components/teachers/list/TeachersList";

type Teacher = TeacherListItem;

export function TeachersClient() {
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Teacher | null>(null);
  const [certificationFilter, setCertificationFilter] = useState<
    "all" | "certified" | "notCertified"
  >("all");
  const { data: teachers = [], isLoading, isError, error } = useTeachers();
  const { data: statsTotals } = useTeacherStats();
  const { submit, isDeleting, toast, closeToast } = useDeleteTeacher();
  const stats = useMemo(
    () => buildTeacherStats(teachers, statsTotals),
    [teachers, statsTotals],
  );

  const { table } = useTeachersTable(teachers);
  const totalTeachers = table.getFilteredRowModel().rows.length;

  useEffect(() => {
    table.setGlobalFilter(query);
  }, [query, table]);

  useEffect(() => {
    table
      .getColumn("certified")
      ?.setFilterValue(
        certificationFilter === "all" ? undefined : certificationFilter,
      );
  }, [certificationFilter, table]);

  useEffect(() => {
    table.setPageIndex(0);
  }, [query, certificationFilter, teachers.length, table]);

  const handleDelete = (teacher: Teacher) => {
    setDeleteTarget(teacher);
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
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
      <BannerHeader />

      <MotionSection as="main" className="flex-1 p-5">
        <HeaderContentDashboard
          title="Teacher Management"
          description="Manage teaching staff, assign subjects, and track performance across your institution"
        />
        <TeachersStatsGrid stats={stats} />
        <TeachersSearch query={query} onChange={setQuery} />
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load teachers."}
          </div>
        ) : (
          <TeachersList
            table={table}
            teachers={table.getRowModel().rows.map((row) => row.original)}
            totalTeachers={totalTeachers}
            onDelete={handleDelete}
            addHref="/dashboard/users/teachers/add-teacher"
            certificationFilter={certificationFilter}
            onCertificationChange={setCertificationFilter}
            onClearFilters={() => {
              setCertificationFilter("all");
              setQuery("");
            }}
            isLoading={isLoading}
          />
        )}
      </MotionSection>
    </>
  );
}
