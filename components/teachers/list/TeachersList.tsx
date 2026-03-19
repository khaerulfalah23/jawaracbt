import Link from "next/link";
import type { Table } from "@tanstack/react-table";
import Filter from "@/components/ui/Filter";
import CardSkeleton from "@/components/ui/CardSkeleton";
import Pagination from "@/components/ui/Pagination";
import type { TeacherListItem } from "@/types/users/teachers";
import { TeacherCard } from "@/components/teachers/list/TeacherCard";
import { Plus } from "lucide-react";

type TeachersListProps = {
  table: Table<TeacherListItem>;
  teachers: TeacherListItem[];
  totalTeachers: number;
  onDelete: (teacher: TeacherListItem) => void;
  addHref: string;
  certificationFilter: "all" | "certified" | "notCertified";
  onCertificationChange: (value: "all" | "certified" | "notCertified") => void;
  onClearFilters: () => void;
  isLoading: boolean;
};

export function TeachersList({
  table,
  teachers,
  totalTeachers,
  onDelete,
  addHref,
  certificationFilter,
  onCertificationChange,
  onClearFilters,
  isLoading,
}: TeachersListProps) {
  const skeletonCount = table.getState().pagination.pageSize;

  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2 mb-6">
      <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-[#0F172A] text-lg font-bold ml-5">All Teachers</h3>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:mr-2 w-full sm:w-auto">
          <Filter title="Certification" onReset={onClearFilters}>
            <select
              className="w-full rounded-lg border border-[#DCDEDD] px-3 py-2 text-sm focus:outline-none focus:border-[#EF3F09]"
              value={certificationFilter}
              onChange={(event) =>
                onCertificationChange(
                  event.target.value as "all" | "certified" | "notCertified",
                )
              }
            >
              <option value="all">All teachers</option>
              <option value="certified">Certified only</option>
              <option value="notCertified">Not certified</option>
            </select>
          </Filter>

          <Link
            href={addHref}
            className="btn-secondary text-sm px-4 py-2 rounded-lg hover:brightness-110 transition-all duration-300 blue-gradient blue-btn-shadow flex items-center gap-2"
          >
            <Plus className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-semibold">Add New</span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-[20px] px-4 pt-6 pb-4">
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {Array.from({ length: skeletonCount }).map((_, index) => (
              <CardSkeleton key={`teacher-skeleton-${index}`} />
            ))}
          </div>
        ) : teachers.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
            No teachers found.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {teachers.map((teacher) => (
                <TeacherCard
                  key={teacher.id}
                  teacher={teacher}
                  onDelete={onDelete}
                />
              ))}
            </div>

            <Pagination
              total={totalTeachers}
              pageIndex={table.getState().pagination.pageIndex}
              pageSize={table.getState().pagination.pageSize}
              pageCount={table.getPageCount()}
              canPreviousPage={table.getCanPreviousPage()}
              canNextPage={table.getCanNextPage()}
              onPrevious={() => table.previousPage()}
              onNext={() => table.nextPage()}
              onPageChange={(page) => table.setPageIndex(page)}
            />
          </>
        )}
      </div>
    </div>
  );
}
