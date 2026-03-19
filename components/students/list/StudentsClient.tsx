"use client";

import { useEffect, useMemo, useState } from "react";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import BannerHeader from "@/components/dashboard/shared/BannerHeader";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import { useDeleteStudent } from "@/hooks/users/students/useDeleteStudent";
import { useStudents } from "@/hooks/users/students/useStudents";
import { useStudentStats } from "@/hooks/users/students/useStudentStats";
import { useStudentsTable } from "@/hooks/users/students/useStudentsTable";
import type { StudentListItem } from "@/types/users/students";
import { StudentsHeader } from "@/components/students/list/StudentsHeader";
import {
  buildStudentStats,
  StudentsStatsGrid,
} from "@/components/students/list/StudentsStatsGrid";
import { StudentsSearch } from "@/components/students/list/StudentsSearch";
import { StudentsList } from "@/components/students/list/StudentsList";

type Student = StudentListItem;

export function StudentsClient() {
  const [query, setQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const { data: students = [], isLoading, isError, error } = useStudents();
  const { data: statsTotals } = useStudentStats();
  const { submit, isDeleting, toast, closeToast } = useDeleteStudent();
  const stats = useMemo(
    () => buildStudentStats(students, statsTotals),
    [students, statsTotals],
  );
  const { table } = useStudentsTable(students);
  const totalStudents = table.getFilteredRowModel().rows.length;
  const gradeOptions = useMemo(() => {
    const grades = Array.from(
      new Set(students.map((student) => student.grade).filter(Boolean)),
    );
    grades.sort((a, b) => a.localeCompare(b));
    return grades;
  }, [students]);

  useEffect(() => {
    table.setGlobalFilter(query);
  }, [query, table]);

  useEffect(() => {
    table
      .getColumn("grade")
      ?.setFilterValue(gradeFilter === "all" ? undefined : gradeFilter);
  }, [gradeFilter, table]);

  useEffect(() => {
    table.setPageIndex(0);
  }, [query, gradeFilter, students.length, table]);

  const handleDelete = (student: Student) => {
    setDeleteTarget(student);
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
        entityLabel="Student"
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
      <BannerHeader />

      <MotionSection as="main" className="flex-1 p-5">
        <StudentsHeader />
        <StudentsStatsGrid stats={stats} />
        <StudentsSearch query={query} onChange={setQuery} />
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load students."}
          </div>
        ) : (
          <StudentsList
            table={table}
            students={table.getRowModel().rows.map((row) => row.original)}
            totalStudents={totalStudents}
            onDelete={handleDelete}
            addHref="/dashboard/users/students/add-student"
            gradeFilter={gradeFilter}
            gradeOptions={gradeOptions}
            onGradeChange={setGradeFilter}
            onClearFilters={() => {
              setGradeFilter("all");
              setQuery("");
            }}
            isLoading={isLoading}
          />
        )}
      </MotionSection>
    </>
  );
}
