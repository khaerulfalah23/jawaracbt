"use client";

import { useEffect, useMemo, useState } from "react";
import BannerHeader from "@/components/dashboard/shared/BannerHeader";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import DeleteConfirmModal from "@/components/modals/DeleteConfirmModal";
import Toast from "@/components/modals/Toast";
import { useDeleteTopic } from "@/hooks/topics/useDeleteTopic";
import { useTopics } from "@/hooks/topics/useTopics";
import { useTopicsTable } from "@/hooks/topics/useTopicsTable";
import type { TopicListItem } from "@/types/topics";
import { TopicsHeader } from "@/components/topics/list/TopicsHeader";
import {
  buildTopicStats,
  TopicsStatsGrid,
} from "@/components/topics/list/TopicsStatsGrid";
import { TopicsSearch } from "@/components/topics/list/TopicsSearch";
import { TopicsList } from "@/components/topics/list/TopicsList";

export function TopicsClient() {
  const [query, setQuery] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<TopicListItem | null>(null);
  const [photoFilter, setPhotoFilter] = useState<"all" | "has" | "none">("all");
  const { data, isLoading, isError, error } = useTopics();
  const { submit, isDeleting, toast, closeToast } = useDeleteTopic();
  const topics = useMemo(() => data?.topics ?? [], [data?.topics]);
  const totalSubjects = data?.totalSubjects ?? 0;
  const { table } = useTopicsTable(topics);
  const totalTopics = table.getFilteredRowModel().rows.length;

  useEffect(() => {
    table.setGlobalFilter(query);
  }, [query, table]);

  useEffect(() => {
    table.setPageIndex(0);
  }, [query, photoFilter, topics.length, table]);

  useEffect(() => {
    table
      .getColumn("photoUrl")
      ?.setFilterValue(photoFilter === "all" ? undefined : photoFilter);
  }, [photoFilter, table]);

  const stats = useMemo(
    () => buildTopicStats(topics, totalSubjects),
    [topics, totalSubjects],
  );

  const handleDelete = (topic: TopicListItem) => {
    setDeleteTarget(topic);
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
        teacherName={deleteTarget?.name ?? "this topic"}
        entityLabel="Topic"
        confirmLabel="Delete Topic"
        isLoading={isDeleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
      <BannerHeader />

      <MotionSection as="main" className="flex-1 p-5">
        <TopicsHeader />
        <TopicsStatsGrid stats={stats} />
        <TopicsSearch query={query} onChange={setQuery} />
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error ? error.message : "Failed to load topics."}
          </div>
        ) : (
          <TopicsList
            table={table}
            topics={table.getRowModel().rows.map((row) => row.original)}
            totalTopics={totalTopics}
            onDelete={handleDelete}
            isLoading={isLoading}
            photoFilter={photoFilter}
            onPhotoFilterChange={setPhotoFilter}
            onClearFilters={() => {
              setPhotoFilter("all");
              setQuery("");
            }}
          />
        )}
      </MotionSection>
    </>
  );
}
