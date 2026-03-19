"use client";

import { useMemo, useState } from "react";
import BannerHeader from "@/components/dashboard/shared/BannerHeader";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import { useDeleteSubject } from "@/hooks/subjects/useDeleteSubject";
import { useSubjects } from "@/hooks/subjects/useSubjects";
import { useTopics } from "@/hooks/topics/useTopics";
import type { SubjectListItem } from "@/types/subjects";
import { SubjectsHeader } from "@/components/subjects/list/SubjectsHeader";
import {
  SubjectsStatsGrid,
  buildStats,
} from "@/components/subjects/list/SubjectsStatsGrid";
import { SubjectsSearch } from "@/components/subjects/list/SubjectsSearch";
import { SubjectsList } from "@/components/subjects/list/SubjectsList";

const ITEMS_PER_PAGE = 9;

export type SubjectsClientProps = {
  basePath?: string;
  title?: string;
  description?: string;
  teacherId?: string;
  showStats?: boolean;
  showActions?: boolean;
  showDetails?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
  showCreate?: boolean;
};

export function SubjectsClient({
  basePath = "/dashboard/schools/subjects",
  title,
  description,
  teacherId,
  showStats = false,
  showActions = true,
  showDetails,
  showEdit,
  showDelete = true,
  showCreate,
}: SubjectsClientProps) {
  const allowDetails = showDetails ?? showActions;
  const allowEdit = showEdit ?? showActions;
  const allowDelete = showDelete ?? showActions;
  const allowCreate = showCreate ?? showActions;
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [topicFilter, setTopicFilter] = useState("all");
  const [deleteTarget, setDeleteTarget] = useState<SubjectListItem | null>(
    null,
  );
  const { data: topicsData, isLoading: isTopicsLoading } = useTopics();
  const selectedTopicId = topicFilter === "all" ? undefined : topicFilter;
  const { data, isLoading, isError, error } = useSubjects({
    topicId: selectedTopicId,
    teacherId,
  });
  const { submit, isDeleting, toast, closeToast } = useDeleteSubject();
  const subjects = useMemo(() => data?.subjects ?? [], [data?.subjects]);
  const topics = useMemo(() => topicsData?.topics ?? [], [topicsData?.topics]);
  const sortedTopics = useMemo(
    () => [...topics].sort((a, b) => a.name.localeCompare(b.name)),
    [topics],
  );
  const stats = useMemo(() => buildStats(data?.stats), [data?.stats]);

  const filteredSubjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return subjects;

    return subjects.filter((subject) => {
      return (
        subject.name.toLowerCase().includes(query) ||
        subject.teacher.name.toLowerCase().includes(query) ||
        subject.category.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, subjects]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredSubjects.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const pagedSubjects = filteredSubjects.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  const handleDelete = (subject: SubjectListItem) => {
    setDeleteTarget(subject);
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
        teacherName={deleteTarget?.name ?? "this subject"}
        entityLabel="Subject"
        confirmLabel="Delete Subject"
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
      <BannerHeader />

      <MotionSection as="main" className="main-content flex-1 p-5">
        <SubjectsHeader title={title} description={description} />
        {showStats ? <SubjectsStatsGrid stats={stats} /> : null}
        <SubjectsSearch
          query={searchQuery}
          onChange={(value) => {
            setSearchQuery(value);
            setCurrentPage(1);
          }}
        />
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load subjects."}
          </div>
        ) : (
          <SubjectsList
            subjects={pagedSubjects}
            totalItems={filteredSubjects.length}
            currentPage={safePage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            onDelete={handleDelete}
            isLoading={isLoading}
            basePath={basePath}
            showDetails={allowDetails}
            showEdit={allowEdit}
            showDelete={allowDelete}
            showCreate={allowCreate}
            pageSize={ITEMS_PER_PAGE}
            topicFilter={topicFilter}
            topics={sortedTopics}
            isTopicsLoading={isTopicsLoading}
            onTopicFilterChange={(value) => {
              setTopicFilter(value);
              setCurrentPage(1);
            }}
            onResetFilter={() => {
              setTopicFilter("all");
              setCurrentPage(1);
            }}
          />
        )}
      </MotionSection>
    </>
  );
}
