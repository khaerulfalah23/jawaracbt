import Link from "next/link";
import CardSkeleton from "@/components/ui/CardSkeleton";
import Filter from "@/components/ui/Filter";
import Pagination from "@/components/ui/Pagination";
import { SubjectCard } from "@/components/subjects/list/SubjectCard";
import type { SubjectListItem } from "@/types/subjects";
import { Plus } from "lucide-react";

type SubjectsListProps = {
  subjects: SubjectListItem[];
  totalItems: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onDelete: (subject: SubjectListItem) => void;
  isLoading: boolean;
  basePath: string;
  showDetails: boolean;
  showEdit: boolean;
  showDelete: boolean;
  showCreate: boolean;
  topicFilter: string;
  topics: Array<{ id: string; name: string }>;
  isTopicsLoading: boolean;
  onTopicFilterChange: (value: string) => void;
  onResetFilter: () => void;
};

export function SubjectsList({
  subjects,
  totalItems,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  onDelete,
  isLoading,
  basePath,
  showDetails,
  showEdit,
  showDelete,
  showCreate,
  topicFilter,
  topics,
  isTopicsLoading,
  onTopicFilterChange,
  onResetFilter,
}: SubjectsListProps) {
  const resolveSubjectHref = (suffix: string) => {
    const trimmed = basePath.replace(/\/$/, "");
    return `${trimmed}${suffix.startsWith("/") ? suffix : `/${suffix}`}`;
  };

  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2 mb-6">
      <div className="flex flex-col gap-3 mb-4 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="text-brand-dark text-lg font-bold ml-5">All Subjects</h3>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end sm:mr-2 w-full sm:w-auto">
          <Filter title="Topic" onReset={onResetFilter}>
            <select
              className="w-full rounded-lg border border-[#DCDEDD] px-3 py-2 text-sm focus:outline-none focus:border-[#EF3F09]"
              value={topicFilter}
              onChange={(event) => onTopicFilterChange(event.target.value)}
              disabled={isTopicsLoading}
            >
              <option value="all">All topics</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.name}
                </option>
              ))}
            </select>
            {isTopicsLoading ? (
              <p className="text-xs text-gray-500">Loading topics...</p>
            ) : null}
          </Filter>
          {showCreate ? (
            <Link
              href={resolveSubjectHref("add-subject")}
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
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6"
          id="subjects-container"
        >
          {isLoading ? (
            Array.from({ length: pageSize }).map((_, index) => (
              <CardSkeleton key={`subject-skeleton-${index}`} />
            ))
          ) : subjects.length === 0 ? (
            <div className="col-span-full py-10 text-center text-sm text-gray-500">
              No subjects found. Try adjusting your search or filters.
            </div>
          ) : (
            subjects.map((subject) => (
              <SubjectCard
                key={subject.id}
                subject={subject}
                onDelete={onDelete}
                basePath={basePath}
                showDetails={showDetails}
                showEdit={showEdit}
                showDelete={showDelete}
              />
            ))
          )}
        </div>

        <Pagination
          total={totalItems}
          pageIndex={currentPage - 1}
          pageSize={pageSize}
          pageCount={totalPages}
          canPreviousPage={currentPage > 1}
          canNextPage={currentPage < totalPages}
          onPrevious={() => onPageChange(Math.max(1, currentPage - 1))}
          onNext={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          onPageChange={(pageIndex) => onPageChange(pageIndex + 1)}
        />
      </div>
    </div>
  );
}
