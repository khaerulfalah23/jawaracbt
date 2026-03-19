"use client";

import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import {
  BookOpen,
  ClipboardList,
  Clock,
  Download,
  Plus,
  Edit,
  Settings,
  UserCog,
  Trophy,
  UserPlus,
  Users,
  CheckCircle,
  XCircle,
} from "lucide-react";
import type {
  ClassroomDetailStudent,
  ClassroomDetailSubject,
} from "@/types/classrooms";

export type ClassroomDetailTab =
  | "subjects"
  | "students"
  | "challenges"
  | "homeworks"
  | "others";

type ClassroomDetailTabsProps = {
  activeTab: ClassroomDetailTab;
  onTabChange: (tab: ClassroomDetailTab) => void;
  subjects: ClassroomDetailSubject[];
  students: ClassroomDetailStudent[];
  showActions?: boolean;
  subjectActionVariant?: "unassign" | "edit" | "download";
  manageExamsEnabled?: boolean;
  manageExamsLabel?: string;
  onAssignSubject: () => void;
  onAssignStudents: () => void;
  onCreateChallenge: () => void;
  onAssignHomework: () => void;
  onManageSettings: () => void;
  onManageExams: (subjectId: string) => void;
  onEditSubject?: (subjectId: string) => void;
  onUnassignSubject: (subjectId: string, subjectName: string) => void;
  onUnassignStudent: (studentId: string, studentName: string) => void;
  onManageStudent: (student: ClassroomDetailStudent) => void;
};

const tabItems: Array<{
  id: ClassroomDetailTab;
  label: string;
  icon: LucideIcon;
}> = [
  { id: "subjects", label: "Subjects", icon: BookOpen },
  { id: "students", label: "Students", icon: Users },
  { id: "challenges", label: "Challenges", icon: Trophy },
  { id: "homeworks", label: "Homeworks", icon: ClipboardList },
  { id: "others", label: "Others", icon: Settings },
];

export function ClassroomDetailTabs({
  activeTab,
  onTabChange,
  subjects,
  students,
  showActions = true,
  subjectActionVariant = "unassign",
  manageExamsEnabled = true,
  manageExamsLabel = "Manage Exams",
  onAssignSubject,
  onAssignStudents,
  onCreateChallenge,
  onAssignHomework,
  onManageSettings,
  onManageExams,
  onEditSubject,
  onUnassignSubject,
  onUnassignStudent,
  onManageStudent,
}: ClassroomDetailTabsProps) {
  return (
    <div className="bg-white rounded-[20px] px-6 py-6 w-full lg:flex-1 min-w-0">
      <div className="flex flex-wrap items-center gap-3 border-b border-[#DCDEDD] pb-4 mb-6">
        {tabItems.map((tab) => (
          <TabButton
            key={tab.id}
            isActive={activeTab === tab.id}
            onClick={() => onTabChange(tab.id)}
            label={tab.label}
            icon={tab.icon}
          />
        ))}
      </div>

      {activeTab === "subjects" ? (
        <>
          <TabSectionHeader
            title="Subjects"
            actionLabel="Assign Subject"
            icon={Plus}
            onClick={onAssignSubject}
            showAction={showActions}
          />
          <SubjectsGrid
            subjects={subjects}
            onManageExams={onManageExams}
            onUnassign={onUnassignSubject}
            onEdit={onEditSubject}
            actionVariant={subjectActionVariant}
            manageExamsEnabled={manageExamsEnabled}
            manageExamsLabel={manageExamsLabel}
          />
        </>
      ) : null}
      {activeTab === "students" ? (
        <>
          <TabSectionHeader
            title="Students"
            actionLabel="Assign Students"
            icon={UserPlus}
            onClick={onAssignStudents}
            showAction={showActions}
          />
          <StudentsGrid
            students={students}
            onUnassign={onUnassignStudent}
            onManage={onManageStudent}
            showActions={showActions}
          />
        </>
      ) : null}
      {activeTab === "challenges" ? (
        <>
          <TabSectionHeader
            title="Challenges"
            actionLabel="Create Challenge"
            icon={Trophy}
            onClick={onCreateChallenge}
            showAction={showActions}
          />
          <EmptyState
            title="No challenges yet"
            description="Create challenges to engage students with classroom competitions."
          />
        </>
      ) : null}
      {activeTab === "homeworks" ? (
        <>
          <TabSectionHeader
            title="Homeworks"
            actionLabel="Assign Homework"
            icon={ClipboardList}
            onClick={onAssignHomework}
            showAction={showActions}
          />
          <EmptyState
            title="No homework assigned"
            description="Assign homework to keep students progressing."
          />
        </>
      ) : null}
      {activeTab === "others" ? (
        <>
          <TabSectionHeader
            title="Settings"
            actionLabel="Manage Settings"
            icon={Settings}
            onClick={onManageSettings}
            showAction={showActions}
          />
          <EmptyState
            title="No additional resources"
            description="Add extra resources or announcements for this classroom."
          />
        </>
      ) : null}
    </div>
  );
}

function TabButton({
  isActive,
  onClick,
  label,
  icon: Icon,
}: {
  isActive: boolean;
  onClick: () => void;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`cursor-pointer px-4 py-2 rounded-[12px] text-sm font-medium flex items-center gap-2 transition-all duration-300 ${
        isActive
          ? "bg-[#EF3F09] text-white"
          : "border border-[#DCDEDD] text-brand-dark hover:border-[#EF3F09]"
      }`}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  );
}

function TabSectionHeader({
  title,
  actionLabel,
  icon: Icon,
  onClick,
  showAction = true,
}: {
  title: string;
  actionLabel: string;
  icon: LucideIcon;
  onClick: () => void;
  showAction?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
      <h3 className="text-brand-dark text-lg font-bold">{title}</h3>
      {showAction ? (
        <button
          type="button"
          onClick={onClick}
          className="cursor-pointer px-4 py-2 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center gap-2"
        >
          <Icon className="w-4 h-4" />
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

function SubjectsGrid({
  subjects,
  onManageExams,
  onUnassign,
  onEdit,
  actionVariant,
  manageExamsEnabled,
  manageExamsLabel,
}: {
  subjects: ClassroomDetailSubject[];
  onManageExams: (subjectId: string) => void;
  onUnassign: (subjectId: string, subjectName: string) => void;
  onEdit?: (subjectId: string) => void;
  actionVariant: "unassign" | "edit" | "download";
  manageExamsEnabled: boolean;
  manageExamsLabel: string;
}) {
  if (subjects.length === 0) {
    return (
      <EmptyState
        title="No subjects assigned"
        description="Assign subjects to this classroom to get started."
      />
    );
  }

  const isEditAction = actionVariant === "edit";
  const isDownloadAction = actionVariant === "download";
  const subjectActionLabel = isDownloadAction
    ? "Download Lesson"
    : isEditAction
      ? "Edit Subject"
      : "Unassign Subject";
  const SubjectActionIcon = isDownloadAction
    ? Download
    : isEditAction
      ? Edit
      : XCircle;
  const subjectActionClass = isDownloadAction
    ? "border border-blue-500 text-blue-500 hover:bg-blue-100 hover:border-blue-500"
    : isEditAction
      ? "border border-[#DCDEDD] text-[#0C1C3C] hover:border-[#EF3F09]"
      : "border border-red-300 text-red-600 hover:border-red-500 hover:bg-red-50";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {subjects.map((subject) => {
        const lessonFiles = subject.lessonFiles ?? [];
        const canDownload = lessonFiles.length > 0;
        return (
          <div
            key={subject.id}
            className="border border-[#DCDEDD] rounded-[16px] p-4"
          >
            <div className="flex gap-4">
              <div className="relative flex-shrink-0">
                {subject.imageUrl ? (
                  <Image
                    src={subject.imageUrl}
                    alt={subject.name}
                    width={112}
                    height={80}
                    unoptimized
                    className="w-28 h-20 object-cover rounded-[8px]"
                  />
                ) : (
                  <div className="w-28 h-20 rounded-[8px] bg-[#F7F7F7] border border-dashed border-[#DCDEDD] flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-gray-400" />
                  </div>
                )}
                <span className="absolute bottom-1 left-1 text-[#0C1C3C] text-xs font-semibold bg-[#C5E151] px-1 py-0.5 rounded shadow-lg">
                  {subject.category}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h5 className="text-brand-dark text-base font-semibold mb-1 truncate">
                  {subject.name}
                </h5>
                <div className="flex items-center gap-1 mb-2">
                  <ClipboardList className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600 text-sm">
                    {subject.examsCount} Exams
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  {subject.teacherPhotoUrl ? (
                    <Image
                      src={subject.teacherPhotoUrl}
                      alt={subject.teacherName}
                      width={24}
                      height={24}
                      unoptimized
                      className="w-6 h-6 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#E5E7EB] text-gray-600 text-[10px] font-semibold flex items-center justify-center">
                      {getInitials(subject.teacherName)}
                    </div>
                  )}
                  <span className="text-gray-500 text-xs">
                    {subject.teacherName}
                  </span>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 mt-4">
              <button
                type="button"
                onClick={
                  manageExamsEnabled
                    ? () => onManageExams(subject.id)
                    : undefined
                }
                disabled={!manageExamsEnabled}
                className={`w-full px-3 py-2 border rounded-[8px] text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${
                  manageExamsEnabled
                    ? "cursor-pointer border-[#DCDEDD] hover:border-[#EF3F09]"
                    : "cursor-not-allowed border-[#DCDEDD] opacity-60"
                }`}
              >
                <ClipboardList className="w-4 h-4 text-[#0C1C3C] shrink-0" />
                <span className="text-[#0C1C3C]">{manageExamsLabel}</span>
              </button>
              {isDownloadAction ? (
                <div className="relative w-full">
                  {canDownload ? (
                    <details className="relative">
                      <summary
                        className={`list-none marker:hidden cursor-pointer w-full px-3 py-2 rounded-[8px] text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${subjectActionClass}`}
                      >
                        <SubjectActionIcon className="w-4 h-4 shrink-0" />
                        <span>{subjectActionLabel}</span>
                      </summary>
                      <div className="absolute right-0 mt-2 w-56 rounded-[12px] border border-[#DCDEDD] bg-white shadow-lg z-10 p-2">
                        <p className="text-xs text-gray-500 px-2 py-1">
                          Select file
                        </p>
                        <div className="max-h-40 overflow-y-auto">
                          {lessonFiles.map((file) => (
                            <a
                              key={file.path}
                              href={file.url}
                              target="_blank"
                              rel="noreferrer"
                              className="block px-2 py-2 text-sm text-brand-dark rounded-[8px] hover:bg-gray-50 transition"
                            >
                              {file.name}
                            </a>
                          ))}
                        </div>
                      </div>
                    </details>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="w-full px-3 py-2 rounded-[8px] text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 cursor-not-allowed border border-[#DCDEDD] text-[#0C1C3C] opacity-60"
                    >
                      <SubjectActionIcon className="w-4 h-4 shrink-0" />
                      <span>{subjectActionLabel}</span>
                    </button>
                  )}
                </div>
              ) : isEditAction ? (
                onEdit ? (
                  <button
                    type="button"
                    onClick={() => onEdit(subject.id)}
                    className={`cursor-pointer w-full px-3 py-2 rounded-[8px] text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${subjectActionClass}`}
                  >
                    <SubjectActionIcon className="w-4 h-4 shrink-0" />
                    <span>{subjectActionLabel}</span>
                  </button>
                ) : null
              ) : (
                <button
                  type="button"
                  onClick={() => onUnassign(subject.id, subject.name)}
                  className={`cursor-pointer w-full px-3 py-2 rounded-[8px] text-xs sm:text-sm font-medium transition-all duration-300 flex items-center justify-center gap-2 ${subjectActionClass}`}
                >
                  <SubjectActionIcon className="w-4 h-4 shrink-0" />
                  <span>{subjectActionLabel}</span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function StudentsGrid({
  students,
  onUnassign,
  onManage,
  showActions = true,
}: {
  students: ClassroomDetailStudent[];
  onUnassign: (studentId: string, studentName: string) => void;
  onManage: (student: ClassroomDetailStudent) => void;
  showActions?: boolean;
}) {
  if (students.length === 0) {
    return (
      <EmptyState
        title="No students enrolled"
        description="Add students to this classroom to begin tracking progress."
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
      {students.map((student) => (
        <div
          key={student.id}
          className="border border-[#DCDEDD] rounded-[12px] flex flex-col"
        >
          <div className="p-4">
            {student.photoUrl ? (
              <Image
                src={student.photoUrl}
                alt={student.name}
                width={80}
                height={80}
                unoptimized
                className="w-20 h-20 rounded-full object-cover mx-auto mb-3"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#E5E7EB] text-gray-600 text-sm font-semibold flex items-center justify-center mx-auto mb-3">
                {getInitials(student.name)}
              </div>
            )}
            <div className="flex items-center justify-between mb-2 gap-3">
              <div className="text-left">
                <h5 className="text-brand-dark text-sm font-semibold mb-1 truncate">
                  {student.name}
                </h5>
                <div className="flex items-center gap-1">
                  <StatusIcon status={student.status} />
                  <p
                    className={`text-sm font-medium ${
                      student.status === "passed"
                        ? "text-green-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {student.status === "passed" ? "Passed" : "In progress"}
                  </p>
                </div>
              </div>
              <span
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${
                  student.isActive
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-700"
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    student.isActive ? "bg-green-500" : "bg-gray-400"
                  }`}
                />
                {student.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
          {showActions ? (
            <div className="border-t border-gray-200 p-3 space-y-2">
              <button
                type="button"
                onClick={() => onManage(student)}
                className="cursor-pointer w-full px-3 py-2 border border-[#DCDEDD] rounded-[8px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300 flex items-center justify-center gap-1"
              >
                <UserCog className="w-4 h-4 text-[#0C1C3C]" />
                <span className="text-[#0C1C3C]">Manage Student</span>
              </button>
              <button
                type="button"
                onClick={() => onUnassign(student.id, student.name)}
                className="cursor-pointer w-full px-3 py-2 border border-red-300 rounded-[8px] text-sm font-medium hover:border-red-500 transition-all duration-300 flex items-center justify-center gap-1 hover:bg-red-50"
              >
                <XCircle className="w-4 h-4 text-red-600" />
                <span className="text-red-600">Unassign Student</span>
              </button>
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

function StatusIcon({ status }: { status: "passed" | "in-progress" }) {
  if (status === "passed") {
    return <CheckCircle className="w-4 h-4 text-green-600" />;
  }
  return <Clock className="w-4 h-4 text-yellow-600" />;
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="text-center py-12 border border-dashed border-[#DCDEDD] rounded-[16px]">
      <p className="text-brand-dark text-sm font-semibold mb-1">{title}</p>
      <p className="text-gray-500 text-sm">{description}</p>
    </div>
  );
}

const getInitials = (value: string) => {
  const parts = value.trim().split(" ").filter(Boolean);
  if (parts.length === 0) return "NA";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};
