"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

type PaginationProps = {
  total: number;
  pageIndex: number;
  pageSize: number;
  pageCount: number;
  canPreviousPage: boolean;
  canNextPage: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onPageChange: (pageIndex: number) => void;
};

export default function Pagination({
  total,
  pageIndex,
  pageSize,
  pageCount,
  canPreviousPage,
  canNextPage,
  onPrevious,
  onNext,
  onPageChange,
}: PaginationProps) {
  const start = total === 0 ? 0 : pageIndex * pageSize + 1;
  const end = Math.min(total, (pageIndex + 1) * pageSize);
  const pages = getVisiblePages(pageCount, pageIndex);

  return (
    <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <span>{`Showing ${start}-${end} of ${total} results`}</span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={!canPreviousPage}
          className={`w-10 h-10 rounded-full flex items-center justify-center border border-[#DCDEDD] transition-all duration-300 ${
            canPreviousPage
              ? "text-[#0F172A] hover:border-[#EF3F09]"
              : "text-gray-400 cursor-not-allowed opacity-50"
          }`}
          aria-label="Previous page"
          onClick={onPrevious}
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        <div className="flex gap-1">
          {pages.map((page) => (
            <button
              key={page}
              type="button"
              aria-current={page === pageIndex ? "page" : undefined}
              className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                page === pageIndex
                  ? "bg-[#EF3F09] text-white"
                  : "border border-[#DCDEDD] text-[#0F172A] hover:border-[#EF3F09]"
              }`}
              onClick={() => onPageChange(page)}
            >
              {page + 1}
            </button>
          ))}
        </div>

        <button
          type="button"
          className={`w-10 h-10 rounded-full flex items-center justify-center border border-[#DCDEDD] transition-all duration-300 ${
            canNextPage
              ? "text-[#0F172A] hover:border-[#EF3F09]"
              : "text-gray-400 cursor-not-allowed opacity-50"
          }`}
          aria-label="Next page"
          onClick={onNext}
          disabled={!canNextPage}
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function getVisiblePages(totalPages: number, currentPage: number) {
  if (totalPages <= 1) return [0];
  const start = Math.max(0, currentPage - 2);
  const end = Math.min(totalPages - 1, currentPage + 2);
  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}
