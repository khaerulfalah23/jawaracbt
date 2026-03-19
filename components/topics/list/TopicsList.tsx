import Link from "next/link";
import type { Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import CardSkeleton from "@/components/ui/CardSkeleton";
import Filter from "@/components/ui/Filter";
import Pagination from "@/components/ui/Pagination";
import type { TopicListItem } from "@/types/topics";
import { TopicCard } from "@/components/topics/list/TopicCard";

type TopicsListProps = {
  table: Table<TopicListItem>;
  topics: TopicListItem[];
  totalTopics: number;
  onDelete: (topic: TopicListItem) => void;
  isLoading: boolean;
  photoFilter: "all" | "has" | "none";
  onPhotoFilterChange: (value: "all" | "has" | "none") => void;
  onClearFilters: () => void;
};

export function TopicsList({
  table,
  topics,
  totalTopics,
  onDelete,
  isLoading,
  photoFilter,
  onPhotoFilterChange,
  onClearFilters,
}: TopicsListProps) {
  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2 mb-6">
      <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-[#0F172A] text-lg font-bold ml-5">All Topics</h3>

        <div className="flex flex-col gap-3 mr-2 sm:flex-row sm:items-center">
          <Filter title="Photo" onReset={onClearFilters}>
            <select
              className="w-full rounded-lg border border-[#DCDEDD] px-3 py-2 text-sm focus:outline-none focus:border-[#EF3F09]"
              value={photoFilter}
              onChange={(event) =>
                onPhotoFilterChange(
                  event.target.value as "all" | "has" | "none",
                )
              }
            >
              <option value="all">All topics</option>
              <option value="has">Has photo</option>
              <option value="none">No photo</option>
            </select>
          </Filter>

          <Link
            href="/dashboard/schools/topics/add-topic"
            className="btn-secondary text-sm px-4 py-2 rounded-lg hover:brightness-110 transition-all duration-300 blue-gradient blue-btn-shadow"
          >
            <Plus className="w-4 h-4 text-white" />
            <span className="text-white text-sm font-semibold">Add New</span>
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-[20px] px-4 pt-6 pb-4">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <CardSkeleton key={`topic-skeleton-${index}`} />
            ))}
          </div>
        ) : topics.length === 0 ? (
          <div className="rounded-[16px] border border-dashed border-gray-200 p-6 text-center text-sm text-gray-500">
            No topics found.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {topics.map((topic, index) => (
                <TopicCard
                  key={topic.id}
                  topic={topic}
                  onDelete={onDelete}
                  iconIndex={index}
                />
              ))}
            </div>

            <Pagination
              total={totalTopics}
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
