"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { BookOpen, Search, X } from "lucide-react";
import type { TopicListItem } from "@/types/topics";

type SelectTopicModalProps = {
  isOpen: boolean;
  topics: TopicListItem[];
  selectedTopicId?: string | null;
  isLoading?: boolean;
  onClose: () => void;
  onSelectTopic: (topic: TopicListItem) => void;
};

const SelectTopicModal = ({
  isOpen,
  topics,
  selectedTopicId,
  isLoading = false,
  onClose,
  onSelectTopic,
}: SelectTopicModalProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTopics = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return topics;
    return topics.filter((topic) => topic.name.toLowerCase().includes(query));
  }, [topics, searchQuery]);

  // Close modal on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleSelectTopic = (topic: TopicListItem) => {
    onSelectTopic(topic);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-topic-title"
    >
      <div className="bg-white rounded-[20px] border border-[#DCDEDD] w-full max-w-4xl mx-4 max-h-[80vh] overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-[#DCDEDD]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#C5E151] rounded-[12px] flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-[#324700]" />
              </div>
              <div>
                <h3
                  id="select-topic-title"
                  className="text-brand-dark text-xl font-bold"
                >
                  Select Topic
                </h3>
                <p className="text-brand-dark text-sm font-normal">
                  Choose a topic for this subject
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer w-10 h-10 rounded-full border border-[#DCDEDD] flex items-center justify-center hover:border-[#EF3F09] transition-all duration-200"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-6 border-b border-[#DCDEDD]">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 border border-[#DCDEDD] rounded-[16px] hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
              placeholder="Search topics..."
            />
          </div>
        </div>

        {/* Topics List */}
        <div className="p-6 overflow-y-auto max-h-96">
          {isLoading ? (
            <div className="text-center py-8 text-sm text-gray-500">
              Loading topics...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTopics.map((topic) => {
                const isSelected = topic.id === selectedTopicId;

                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => handleSelectTopic(topic)}
                    className={`cursor-pointer topic-card border rounded-[16px] transition-all duration-300 p-4 text-left ${
                      isSelected
                        ? "border-[#EF3F09] ring-1 ring-[#EF3F09]"
                        : "border-[#DCDEDD] hover:border-[#EF3F09] hover:shadow-lg"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 relative flex items-center justify-center rounded-[12px] overflow-hidden">
                        {topic.photoUrl ? (
                          <Image
                            src={topic.photoUrl}
                            alt={topic.name}
                            width={56}
                            height={56}
                            unoptimized
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <>
                            <div className="w-full h-full absolute bg-[#C5E151] rounded-[12px]" />
                            <BookOpen className="w-6 h-6 text-[#324700] relative z-10" />
                          </>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-brand-dark text-base font-bold">
                          {topic.name}
                        </h4>
                        <p className="text-brand-dark text-sm font-normal">
                          {topic.about || "No description available."}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* No Results */}
          {!isLoading && filteredTopics.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                No topics found matching &quot;{searchQuery}&quot;
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectTopicModal;
