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
import type { TopicListItem } from "@/types/topics";

const DEFAULT_PAGE_SIZE = 6;

export function useTopicsTable(data: TopicListItem[]) {
  const globalFilterFn: FilterFn<TopicListItem> = (
    row,
    _columnId,
    filterValue,
  ) => {
    const query = String(filterValue ?? "").toLowerCase().trim();
    if (!query) return true;

    const { name, about } = row.original;
    const haystack = `${name} ${about}`.toLowerCase();
    return haystack.includes(query);
  };

  const columns = useMemo<ColumnDef<TopicListItem>[]>(
    () => [
      {
        accessorKey: "name",
      },
      {
        accessorKey: "about",
      },
      {
        accessorKey: "photoUrl",
        filterFn: (row, columnId, value) => {
          if (!value || value === "all") return true;
          const hasPhoto = Boolean(row.getValue<string | null>(columnId));
          return value === "has" ? hasPhoto : !hasPhoto;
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
