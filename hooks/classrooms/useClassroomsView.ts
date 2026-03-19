"use client";

import { useMemo, useState } from "react";
import type { ClassroomListItem } from "@/types/classrooms";

type UseClassroomsViewResult = {
  searchQuery: string;
  gradeFilter: string;
  gradeOptions: Array<{ value: string; label: string }>;
  currentPage: number;
  totalPages: number;
  pagedClassrooms: ClassroomListItem[];
  totalItems: number;
  handleSearchChange: (value: string) => void;
  handleGradeChange: (value: string) => void;
  resetFilters: () => void;
  setCurrentPage: (page: number) => void;
};

export function useClassroomsView(
  classrooms: ClassroomListItem[],
  itemsPerPage = 9,
): UseClassroomsViewResult {
  const [searchQuery, setSearchQuery] = useState("");
  const [gradeFilter, setGradeFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const gradeOptions = useMemo(() => {
    const grades = new Set<number>();
    let hasUnassigned = false;

    classrooms.forEach((classroom) => {
      if (typeof classroom.gradeValue === "number") {
        grades.add(classroom.gradeValue);
      } else {
        hasUnassigned = true;
      }
    });

    const sortedGrades = Array.from(grades).sort((a, b) => a - b);
    const options = [
      { value: "all", label: "All grades" },
      ...sortedGrades.map((grade) => ({
        value: String(grade),
        label: `Grade ${grade}`,
      })),
    ];

    if (hasUnassigned) {
      options.push({ value: "none", label: "No grade assigned" });
    }

    return options;
  }, [classrooms]);

  const filteredClassrooms = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const gradeValue =
      gradeFilter !== "all" && gradeFilter !== "none"
        ? Number(gradeFilter)
        : null;

    return classrooms.filter(
      (classroom) => {
        if (gradeFilter === "none") {
          if (classroom.gradeValue !== null) return false;
        } else if (gradeValue !== null) {
          if (classroom.gradeValue !== gradeValue) return false;
        }

        if (!query) return true;
        return (
          classroom.name.toLowerCase().includes(query) ||
          classroom.grade.toLowerCase().includes(query)
        );
      },
    );
  }, [classrooms, gradeFilter, searchQuery]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredClassrooms.length / itemsPerPage),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * itemsPerPage;
  const pagedClassrooms = filteredClassrooms.slice(
    startIndex,
    startIndex + itemsPerPage,
  );

  const handlePageChange = (page: number) => {
    const nextPage = Math.min(Math.max(page, 1), totalPages);
    setCurrentPage(nextPage);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleGradeChange = (value: string) => {
    setGradeFilter(value);
    setCurrentPage(1);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setGradeFilter("all");
    setCurrentPage(1);
  };

  return {
    searchQuery,
    gradeFilter,
    gradeOptions,
    currentPage: safePage,
    totalPages,
    pagedClassrooms,
    totalItems: filteredClassrooms.length,
    handleSearchChange,
    handleGradeChange,
    resetFilters,
    setCurrentPage: handlePageChange,
  };
}
