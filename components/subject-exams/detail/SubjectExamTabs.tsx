"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Award,
  CheckCircle,
  Edit,
  FileText,
  Gift,
  Plus,
  Trash2,
  Users,
} from "lucide-react";
import type {
  SubjectExamQuestion,
  SubjectExamQuestionType,
  SubjectExamStudent,
  SubjectExamStudentResult,
  SubjectExamStudentStatus,
} from "@/types/subjects/exams";

export type SubjectExamTabKey =
  | "questions"
  | "students"
  | "rewards"
  | "certificate";

type SubjectExamTabsProps = {
  questions: SubjectExamQuestion[];
  students: SubjectExamStudent[];
  totalPoints: number;
  canManage: boolean;
  onAddQuestion: () => void;
  onEditQuestion: (questionId: string) => void;
  onDeleteQuestion: (questionId: string) => void;
  onViewStudent: (studentId: string) => void;
};

const getQuestionTypeLabel = (type: SubjectExamQuestionType) =>
  type === "multiple-choice" ? "Pilihan Ganda" : "Essay";

const getQuestionTypeColor = (type: SubjectExamQuestionType) =>
  type === "multiple-choice"
    ? "bg-blue-100 text-blue-800"
    : "bg-purple-100 text-purple-800";

const getQuestionIcon = (type: SubjectExamQuestionType) =>
  type === "multiple-choice" ? (
    <CheckCircle className="w-5 h-5 text-blue-600" />
  ) : (
    <FileText className="w-5 h-5 text-purple-600" />
  );

const getQuestionIconBg = (type: SubjectExamQuestionType) =>
  type === "multiple-choice" ? "bg-blue-100" : "bg-purple-100";

const getStatusBadge = (status: SubjectExamStudentStatus) => {
  switch (status) {
    case "completed":
      return (
        <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
          Completed
        </span>
      );
    case "in-progress":
      return (
        <span className="inline-block px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-semibold rounded-full">
          In Progress
        </span>
      );
    default:
      return (
        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full">
          Not Started
        </span>
      );
  }
};

const getResultBadge = (result: SubjectExamStudentResult) => {
  switch (result) {
    case "passed":
      return (
        <span className="inline-block px-2 py-1 bg-green-100 text-green-800 text-xs font-semibold rounded-full">
          Passed
        </span>
      );
    case "not-passed":
      return (
        <span className="inline-block px-2 py-1 bg-red-100 text-red-800 text-xs font-semibold rounded-full">
          Not Passed
        </span>
      );
    default:
      return (
        <span className="inline-block px-2 py-1 bg-gray-100 text-gray-600 text-xs font-semibold rounded-full">
          -
        </span>
      );
  }
};

export function SubjectExamTabs({
  questions,
  students,
  totalPoints,
  canManage,
  onAddQuestion,
  onEditQuestion,
  onDeleteQuestion,
  onViewStudent,
}: SubjectExamTabsProps) {
  const [activeTab, setActiveTab] = useState<SubjectExamTabKey>("questions");
  const isMaxPointsReached = totalPoints >= 100;

  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold ml-5">
          Exam Management
        </h3>
      </div>
      <div className="bg-white rounded-[20px] px-6 py-6 w-full">
        <div className="mb-6">
          <nav className="flex flex-wrap gap-2" role="tablist" aria-label="Exam sections">
            {(
              [
                { key: "questions", label: "Questions" },
                { key: "students", label: "Students" },
                { key: "rewards", label: "Rewards" },
                { key: "certificate", label: "Certificate" },
              ] as Array<{ key: SubjectExamTabKey; label: string }>
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                id={`tab-${tab.key}`}
                role="tab"
                aria-selected={activeTab === tab.key}
                aria-controls={`panel-${tab.key}`}
                className={`cursor-pointer px-4 py-2 rounded-full font-medium text-sm transition-all duration-300 ${
                  activeTab === tab.key
                    ? "bg-[#EF3F09] text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-[#0C1C3C] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        {activeTab === "questions" && (
          <div role="tabpanel" id="panel-questions" aria-labelledby="tab-questions">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
              <h4 className="text-brand-dark text-lg font-bold">
                Exam Questions ({questions.length})
              </h4>
              {canManage ? (
                <button
                  type="button"
                  onClick={onAddQuestion}
                  disabled={isMaxPointsReached}
                  className={
                    isMaxPointsReached
                      ? "cursor-not-allowed px-4 py-3 bg-gray-300 text-white rounded-[12px] font-medium flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
                      : "cursor-pointer px-4 py-3 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:bg-[#EF3F09]"
                  }
                >
                  <Plus className="w-4 h-4" />
                  {isMaxPointsReached
                    ? "Maximum Points Reached (100)"
                    : "Add New Question"}
                </button>
              ) : null}
            </div>

            {questions.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#DCDEDD] p-6 text-center text-sm text-gray-500">
                No questions available yet.
              </div>
            ) : (
              <div className="space-y-4">
                {questions.map((question) => (
                  <div
                    key={question.id}
                    className="p-3 border border-[#DCDEDD] rounded-[12px] hover:shadow-lg transition-all duration-300 hover:border-[#EF3F09]"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center bg-white">
                          <span className="text-gray-600 text-xs font-bold">
                            {question.number}
                          </span>
                        </div>
                        <div
                          className={`w-10 h-10 rounded-[8px] flex items-center justify-center ${getQuestionIconBg(
                            question.type,
                          )}`}
                        >
                          {getQuestionIcon(question.type)}
                        </div>
                        <div>
                          <span
                            className={`inline-block px-2 py-1 text-xs font-semibold rounded-full mb-2 ${getQuestionTypeColor(
                              question.type,
                            )}`}
                          >
                            {getQuestionTypeLabel(question.type)}
                          </span>
                          <h5 className="text-brand-dark text-base font-semibold mb-1">
                            {question.text}
                          </h5>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded-full font-semibold">
                          {question.points} pts
                        </span>
                        {canManage ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditQuestion(question.id)}
                              className="cursor-pointer p-2 text-gray-400 hover:text-[#EF3F09] transition-colors border border-gray-300 hover:border-[#EF3F09] rounded-full"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteQuestion(question.id)}
                              className="cursor-pointer p-2 text-gray-400 hover:text-red-600 transition-colors border border-gray-300 hover:border-red-500 rounded-full"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : null}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "students" && (
          <div role="tabpanel" id="panel-students" aria-labelledby="tab-students">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-brand-dark text-lg font-bold">
                Enrolled Students ({students.length})
              </h4>
            </div>

            {students.length === 0 ? (
              <div className="rounded-[12px] border border-dashed border-[#DCDEDD] p-6 text-center text-sm text-gray-500">
                No students enrolled yet.
              </div>
            ) : (
              <div className="space-y-4">
                {students.map((student) => (
                  <div
                    key={student.id}
                    className="p-3 border border-[#DCDEDD] rounded-[12px] hover:shadow-lg transition-all duration-300 hover:border-[#EF3F09]"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div className="flex flex-wrap items-center gap-6">
                        <div className="flex items-center gap-4">
                          {student.photoUrl ? (
                            <Image
                              src={student.photoUrl}
                              alt={student.name}
                              width={48}
                              height={48}
                              unoptimized
                              className="w-12 h-12 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                              <Users className="w-5 h-5 text-gray-400" />
                            </div>
                          )}
                          <div>
                            <h5 className="text-brand-dark text-base font-semibold">
                              {student.name}
                            </h5>
                            <p className="text-gray-500 text-sm">
                              {student.email}
                            </p>
                          </div>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500 text-xs">Status</p>
                          {getStatusBadge(student.status)}
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500 text-xs">Result</p>
                          {getResultBadge(student.result)}
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-center">
                          <p className="text-gray-500 text-xs">Score</p>
                          <p
                            className={`text-lg font-bold ${
                              student.score !== null
                                ? "text-brand-dark"
                                : "text-gray-400"
                            }`}
                          >
                            {totalPoints > 0 && student.score !== null
                              ? `${student.score}/${totalPoints}`
                              : "-"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onViewStudent(student.id)}
                          className="cursor-pointer px-3 py-2 border border-[#DCDEDD] rounded-[8px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300 text-[#0C1C3C]"
                        >
                          View Answers
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "rewards" && (
          <div role="tabpanel" id="panel-rewards" aria-labelledby="tab-rewards">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-brand-dark text-lg font-bold">
                Reward System
              </h4>
            </div>
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Gift className="w-8 h-8 text-gray-400" />
              </div>
              <h5 className="text-gray-500 text-lg font-medium mb-2">
                Coming Soon
              </h5>
              <p className="text-gray-400 text-sm">
                Reward management system will be available soon.
              </p>
            </div>
          </div>
        )}

        {activeTab === "certificate" && (
          <div role="tabpanel" id="panel-certificate" aria-labelledby="tab-certificate">
            <div className="flex items-center justify-between mb-6">
              <h4 className="text-brand-dark text-lg font-bold">
                Certificates
              </h4>
            </div>
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-gray-400" />
              </div>
              <h5 className="text-gray-500 text-lg font-medium mb-2">
                Coming Soon
              </h5>
              <p className="text-gray-400 text-sm">
                Certificate management system will be available soon.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
