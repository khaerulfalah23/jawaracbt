"use client";

import Image from "next/image";
import { useMemo } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Clock,
  HelpCircle,
  Home,
  Eye,
  Building2,
} from "lucide-react";
import { useTakeExam } from "@/hooks/subjects/useTakeExam";
import { useCurrentUserProfile } from "@/hooks/users/useCurrentUserProfile";

type FinishExamClientProps = {
  examId: string;
  backToDashboardHref: string;
  viewResultsHref: string;
};

const formatDateTime = (value?: string | null) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatDurationLabel = (value?: string | null) => {
  if (!value || value === "-") return "-";
  return value;
};

const formatDurationFromDates = (
  startedAt?: string | null,
  completedAt?: string | null,
) => {
  if (!startedAt || !completedAt) return null;
  const start = new Date(startedAt);
  const end = new Date(completedAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null;
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) return null;

  const totalSeconds = Math.floor(diffMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  if (minutes > 0) {
    return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`;
  }
  return `${seconds}s`;
};

export function FinishExamClient({
  examId,
  backToDashboardHref,
  viewResultsHref,
}: FinishExamClientProps) {
  const { data } = useTakeExam(examId);
  const { data: profile } = useCurrentUserProfile();

  const answeredLabel = useMemo(() => {
    const answered = data?.attempt?.answeredQuestions ?? 0;
    const total = data?.attempt?.totalQuestions ?? data?.questions.length ?? 0;
    return `${answered} of ${total}`;
  }, [data]);

  const completionLabel = useMemo(() => {
    const actual = formatDurationFromDates(
      data?.attempt?.attemptStartedAt,
      data?.attempt?.completedAt,
    );
    return actual ?? formatDurationLabel(data?.exam.durationLabel);
  }, [data]);

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <div className="flex min-h-screen">
        <div className="hidden md:block" style={{ width: "calc(35% - 60px)" }}>
          <div className="w-full h-full bg-cover bg-center bg-no-repeat bg-[url('https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=2670&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')]" />
        </div>

        <div className="flex-1 flex flex-col justify-center px-6 sm:px-10 lg:px-12 py-10">
          <div className="w-full max-w-2xl mx-auto bg-[#F7F7F7] rounded-[20px] pt-6 px-4 pb-4">
            <div className="mb-[50px]">
              <div className="flex items-center justify-center gap-4 ml-6">
                <div className="w-16 h-16 relative flex items-center justify-center">
                  <div className="w-16 h-16 absolute bg-[#EF3F09] rounded-full" />
                  <Building2 className="w-8 h-8 text-white relative z-10" />
                </div>
                <div>
                  <h1 className="text-brand-dark text-2xl font-extrabold">
                    JawaraCBT
                  </h1>
                  <p className="text-brand-dark text-xs font-normal">
                    Exam Completed
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[20px] px-6 sm:px-8 pt-8 pb-8 border border-gray-200">
              <div className="text-center mb-8">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 bg-[#C5E151] rounded-full flex items-center justify-center">
                    <CheckCircle2 className="w-8 h-8 text-[#0C1C3C]" />
                  </div>
                </div>
                <h2 className="text-brand-dark text-2xl font-bold mb-2">
                  Congratulations!
                </h2>
                <p className="text-gray-600 text-base">
                  You have successfully completed your exam.
                </p>
              </div>

              <div className="bg-[#F7F7F7] rounded-[16px] p-6 mb-8">
                <h3 className="text-brand-dark text-lg font-bold mb-4">
                  Exam Summary
                </h3>

                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <ClipboardList className="w-5 h-5 text-gray-600" />
                      <span className="text-brand-dark text-base font-medium">
                        Exam Name
                      </span>
                    </div>
                    <span className="text-brand-dark text-base font-semibold text-right break-words">
                      {data?.exam.title ?? "Exam"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5 text-gray-600" />
                      <span className="text-brand-dark text-base font-medium">
                        Subject
                      </span>
                    </div>
                    <span className="text-brand-dark text-base font-semibold text-right break-words">
                      {data?.exam.subjectName ?? "Subject"}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <HelpCircle className="w-5 h-5 text-gray-600" />
                      <span className="text-brand-dark text-base font-medium">
                        Questions Answered
                      </span>
                    </div>
                    <span className="text-brand-dark text-base font-semibold">
                      {answeredLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-gray-600" />
                      <span className="text-brand-dark text-base font-medium">
                        Completion Time
                      </span>
                    </div>
                    <span className="text-brand-dark text-base font-semibold">
                      {completionLabel}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-gray-600" />
                      <span className="text-brand-dark text-base font-medium">
                        Submitted At
                      </span>
                    </div>
                    <span className="text-brand-dark text-base font-semibold">
                      {formatDateTime(data?.attempt?.completedAt)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-[#F7F7F7] rounded-[16px] p-6 mb-8">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    {profile?.avatarUrl ? (
                      <div className="w-12 h-12 rounded-full overflow-hidden">
                        <Image
                          src={profile.avatarUrl}
                          alt={profile.name ?? "Student"}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                          unoptimized
                        />
                      </div>
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-500">
                        {(profile?.name ?? "ST").slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <div>
                      <p className="text-brand-dark text-base font-semibold">
                        {profile?.name ?? "Student"}
                      </p>
                      <p className="text-gray-500 text-sm">
                        {profile?.email ?? "-"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 bg-[#C5E151] px-4 py-2 rounded-[12px]">
                    <Award className="w-4 h-4 text-[#0C1C3C]" />
                    <span className="text-[#0C1C3C] text-sm font-semibold">
                      Exam Completed
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                  href={backToDashboardHref}
                  className="flex-1 px-8 py-3 border border-[#DCDEDD] text-brand-dark rounded-[12px] font-medium hover:border-[#EF3F09] hover:text-[#EF3F09] transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Dashboard</span>
                </Link>
                <Link
                  href={viewResultsHref}
                  className="flex-1 px-8 py-3 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>View Results</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
