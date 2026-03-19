"use client";

import { useMemo, useState } from "react";
import {
  type ColumnDef,
  type ColumnFiltersState,
  type FilterFn,
  type PaginationState,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from "@tanstack/react-table";
import type { StudentListItem } from "@/types/users/students";

const DEFAULT_PAGE_SIZE = 8;

export function useStudentsTable(data: StudentListItem[]) {
  const globalFilterFn: FilterFn<StudentListItem> = (
    row,
    _columnId,
    filterValue,
  ) => {
    const query = String(filterValue ?? "").toLowerCase().trim();
    if (!query) return true;

    const { name, email, program, grade } = row.original;
    const haystack = `${name} ${email} ${program} ${grade}`.toLowerCase();
    return haystack.includes(query);
  };

  const columns = useMemo<ColumnDef<StudentListItem>[]>(
    () => [
      {
        accessorKey: "name",
      },
      {
        accessorKey: "email",
      },
      {
        accessorKey: "program",
      },
      {
        accessorKey: "grade",
        filterFn: (row, columnId, value) => {
          if (!value) return true;
          return row.getValue<string>(columnId) === value;
        },
      },
    ],
    [],
  );

  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize: DEFAULT_PAGE_SIZE,
  });
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { pagination, globalFilter, columnFilters },
    onPaginationChange: setPagination,
    onGlobalFilterChange: setGlobalFilter,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    globalFilterFn,
  });

  return { table };
}
