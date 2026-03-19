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
import type { TeacherListItem } from "@/types/users/teachers";

const DEFAULT_PAGE_SIZE = 8;

export function useTeachersTable(data: TeacherListItem[]) {
  const globalFilterFn: FilterFn<TeacherListItem> = (
    row,
    _columnId,
    filterValue,
  ) => {
    const query = String(filterValue ?? "").toLowerCase().trim();
    if (!query) return true;

    const { name, email, subjectsCount } = row.original;
    const haystack = `${name} ${email} ${subjectsCount}`.toLowerCase();
    return haystack.includes(query);
  };

  const columns = useMemo<ColumnDef<TeacherListItem>[]>(
    () => [
      {
        accessorKey: "name",
      },
      {
        accessorKey: "email",
      },
      {
        accessorKey: "subjectsCount",
      },
      {
        accessorKey: "certified",
        filterFn: (row, columnId, value) => {
          if (!value) return true;
          if (value === "certified") {
            return row.getValue<boolean>(columnId) === true;
          }
          if (value === "notCertified") {
            return row.getValue<boolean>(columnId) === false;
          }
          return true;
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
