"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Search, X } from "lucide-react";
import type { TeacherListItem } from "@/types/users/teachers";

type SelectTeacherModalProps = {
  isOpen: boolean;
  teachers: TeacherListItem[];
  selectedTeacherId?: string | null;
  isLoading?: boolean;
  onClose: () => void;
  onSelectTeacher: (teacher: TeacherListItem) => void;
};

const SelectTeacherModal = ({
  isOpen,
  teachers,
  selectedTeacherId,
  isLoading = false,
  onClose,
  onSelectTeacher,
}: SelectTeacherModalProps) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredTeachers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return teachers;
    return teachers.filter(
      (teacher) =>
        teacher.name.toLowerCase().includes(query) ||
        teacher.email.toLowerCase().includes(query),
    );
  }, [teachers, searchQuery]);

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

  const handleSelectTeacher = (teacher: TeacherListItem) => {
    onSelectTeacher(teacher);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleBackdropClick}
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-teacher-title"
    >
      <div className="bg-white rounded-[20px] border border-[#DCDEDD] w-full max-w-3xl mx-4 max-h-[80vh] overflow-hidden">
        <div className="p-6 border-b border-[#DCDEDD]">
          <div className="flex items-center justify-between">
            <div>
              <h3
                id="select-teacher-title"
                className="text-xl font-bold text-brand-dark"
              >
                Choose Teacher
              </h3>
              <p className="text-brand-dark text-sm font-normal">
                Select a teacher to assign this subject
              </p>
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
            <Search className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search teachers..."
              className="w-full pl-10 pr-4 py-3 border border-[#DCDEDD] rounded-[12px] focus:border-[#EF3F09] transition-all duration-300 outline-none"
            />
          </div>
        </div>

        {/* Teachers Grid */}
        <div className="p-6 overflow-y-auto max-h-96">
          {isLoading ? (
            <div className="text-center py-8 text-sm text-gray-500">
              Loading teachers...
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredTeachers.map((teacher) => {
                const isSelected = teacher.id === selectedTeacherId;

                return (
                  <button
                    key={teacher.id}
                    type="button"
                    onClick={() => handleSelectTeacher(teacher)}
                    className={`cursor-pointer teacher-card border rounded-[16px] transition-all duration-300 p-4 text-left ${
                      isSelected
                        ? "border-[#EF3F09] ring-1 ring-[#EF3F09]"
                        : "border-[#DCDEDD] hover:border-[#EF3F09] hover:shadow-lg"
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full overflow-hidden bg-gray-200 flex items-center justify-center">
                        {teacher.avatarUrl ? (
                          <Image
                            src={teacher.avatarUrl}
                            alt={teacher.name}
                            width={56}
                            height={56}
                            className="w-full h-full object-cover"
                            unoptimized
                          />
                        ) : (
                          <span className="text-sm font-semibold text-brand-dark">
                            {teacher.name
                              .split(" ")
                              .filter(Boolean)
                              .slice(0, 2)
                              .map((part) => part[0]?.toUpperCase() ?? "")
                              .join("")}
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h4 className="text-brand-dark text-base font-bold">
                          {teacher.name}
                        </h4>
                        <p className="text-brand-dark text-sm font-normal">
                          {teacher.email}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* No Results */}
          {!isLoading && filteredTeachers.length === 0 && (
            <div className="text-center py-8">
              <p className="text-gray-500">
                No teachers found matching &quot;{searchQuery}&quot;
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectTeacherModal;
