"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import {
  Award,
  BarChart3,
  ClipboardList,
  FileText,
  Search,
  HelpCircle,
  TrendingUp,
  Users,
  CheckCircle,
  Plus,
  UserPlus,
  GraduationCap,
  Eye,
  Calculator,
  Code,
  Atom,
  BookOpen,
} from "lucide-react";
import BannerHeader from "@/components/dashboard/shared/BannerHeader";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import { useDashboardOverview } from "@/hooks/dashboard/useDashboardOverview";

export default function OverviewPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data } = useDashboardOverview();

  const stats = data?.stats;
  const users = useMemo(() => data?.latestUsers ?? [], [data]);
  const exams = useMemo(() => data?.latestExams ?? [], [data]);
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredUsers = useMemo(() => {
    if (!normalizedQuery) return users;
    return users.filter((user) => {
      const name = user.name.toLowerCase();
      const email = user.email.toLowerCase();
      const role = user.role.toLowerCase();
      return (
        name.includes(normalizedQuery) ||
        email.includes(normalizedQuery) ||
        role.includes(normalizedQuery)
      );
    });
  }, [normalizedQuery, users]);

  const filteredExams = useMemo(() => {
    if (!normalizedQuery) return exams;
    return exams.filter((exam) => {
      const name = exam.name.toLowerCase();
      const subject = exam.subjectName.toLowerCase();
      return (
        name.includes(normalizedQuery) || subject.includes(normalizedQuery)
      );
    });
  }, [normalizedQuery, exams]);

  const examVisuals = [
    {
      icon: <Calculator className="w-6 h-6 text-[#0C1C3C] relative z-10" />,
      bgColor: "bg-[#C5E151]",
    },
    {
      icon: <Code className="w-6 h-6 text-[#0C1C3C] relative z-10" />,
      bgColor: "bg-[#FAAC7B]",
    },
    {
      icon: <Atom className="w-6 h-6 text-[#0C1C3C] relative z-10" />,
      bgColor: "bg-[#82D9D7]",
    },
    {
      icon: <BookOpen className="w-6 h-6 text-[#0C1C3C] relative z-10" />,
      bgColor: "bg-[#FAAC7B]",
    },
    {
      icon: <FileText className="w-6 h-6 text-[#0C1C3C] relative z-10" />,
      bgColor: "bg-[#C5E151]",
    },
  ];

  const formatNumber = (value?: number) =>
    new Intl.NumberFormat("en-US").format(value ?? 0);

  const formatPercent = (value?: number) => `${(value ?? 0).toFixed(1)}%`;

  const formatDelta = (value?: number, suffix = "% from last month") => {
    const numeric = value ?? 0;
    const sign = numeric >= 0 ? "+" : "";
    return `${sign}${numeric.toFixed(1)}${suffix}`;
  };

  const formatScoreDelta = (value?: number) => {
    const numeric = value ?? 0;
    const sign = numeric >= 0 ? "+" : "";
    return `${sign}${numeric.toFixed(1)} points higher`;
  };

  const formatExamDate = (value?: string | null) => {
    if (!value) return "TBD";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "TBD";
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };

  const getInitials = (name: string) =>
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("");

  return (
    <>
      {/* Banner Header */}
      <BannerHeader heightClassName="h-[250px]" />

      {/* Dashboard Content */}
      <MotionSection as="main" className="flex-1 p-5">
        {/* Search Section */}
        <div className="bg-white rounded-[20px] mb-6">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] focus:outline-none transition-all duration-300"
                placeholder="Search employees, tasks, reports, projects..."
              />
            </div>
          </div>
        </div>

        {/* Stats Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {/* Total Questions Card */}
          <div className="lg:row-span-2 bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2 flex flex-col">
            <div className="mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Total Questions
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-6 pb-6 flex-1 flex flex-col justify-between">
              <div>
                <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden mb-8">
                  <div className="w-full h-full absolute bg-[#C5E151] rounded-[22px]" />
                  <HelpCircle className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                </div>
                <p className="text-gray-900 text-6xl font-extrabold leading-none mb-4">
                  {formatNumber(stats?.totalQuestions)}
                </p>
                <p className="text-gray-900 text-lg font-medium">
                  Questions in database
                </p>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-green-600 text-sm font-semibold">
                  +{formatNumber(stats?.questionsThisMonth)} this month
                </span>
              </div>
            </div>
          </div>

          {/* Active Exams */}
          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Active Exams
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-900 text-3xl font-extrabold leading-tight my-2">
                    {formatNumber(stats?.activeExams)}
                  </p>
                  <p className="text-green-600 text-sm font-medium">
                    +{formatNumber(stats?.activeExamsThisWeek)} this week
                  </p>
                </div>
                <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                  <div className="w-full h-full absolute bg-[#C5E151] rounded-[22px]" />
                  <ClipboardList className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                </div>
              </div>
            </div>
          </div>

          {/* Completion Rate */}
          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Completion Rate
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-900 text-3xl font-extrabold leading-tight my-2">
                    {formatPercent(stats?.completionRate)}
                  </p>
                  <p className="text-green-600 text-sm font-medium">
                    {formatDelta(stats?.completionRateDelta)}
                  </p>
                </div>
                <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                  <div className="w-full h-full absolute bg-[#82D9D7] rounded-[22px]" />
                  <CheckCircle className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions Card */}
          <div className="lg:row-span-2 bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Quick Actions
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
              <div className="space-y-3">
                <button className="btn-secondary w-full text-left rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] transition-all duration-300 blue-gradient blue-btn-shadow px-4 py-3">
                  <Plus className="w-4 h-4 text-white" />
                  <span className="text-white text-sm font-semibold">
                    Create New Exam
                  </span>
                </button>

                <button className="w-full flex items-center gap-[10px] text-left border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3">
                  <UserPlus className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-900 text-sm font-medium">
                    Add Student
                  </span>
                </button>

                <button className="w-full flex items-center gap-[10px] text-left border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3">
                  <GraduationCap className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-900 text-sm font-medium">
                    Manage Subjects
                  </span>
                </button>

                <button className="w-full flex items-center gap-[10px] text-left border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3">
                  <Users className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-900 text-sm font-medium">
                    Create Classroom
                  </span>
                </button>

                <button className="w-full flex items-center gap-[10px] text-left border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-4 py-3">
                  <BarChart3 className="w-4 h-4 text-gray-600" />
                  <span className="text-gray-900 text-sm font-medium">
                    View Analytics
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Average Score */}
          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Average Score
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-900 text-3xl font-extrabold leading-tight my-2">
                    {(stats?.averageScore ?? 0).toFixed(1)}
                  </p>
                  <p className="text-green-600 text-sm font-medium">
                    {formatScoreDelta(stats?.averageScoreDelta)}
                  </p>
                </div>
                <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                  <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[22px]" />
                  <Award className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                </div>
              </div>
            </div>
          </div>

          {/* Total Students */}
          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Total Students
              </h3>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-900 text-3xl font-extrabold leading-tight my-2">
                    {formatNumber(stats?.totalStudents)}
                  </p>
                  <p className="text-green-600 text-sm font-medium">
                    +{formatNumber(stats?.newStudentsThisMonth)} new enrollments
                  </p>
                </div>
                <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                  <div className="w-full h-full absolute bg-[#C5E151] rounded-[22px]" />
                  <GraduationCap className="w-6 h-6 text-[#0C1C3C] relative z-10" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Latest Users and Exams Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Latest Users */}
          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Latest Users
              </h3>
              <button className="text-sm px-3 py-1 rounded-lg hover:brightness-110 transition-all duration-300 mr-2">
                <span className="text-[#EF3F09] text-sm font-medium">
                  View All
                </span>
              </button>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-6 pb-4">
              <div className="space-y-4">
                {filteredUsers.length === 0 ? (
                  <div className="text-sm text-gray-500">No users found.</div>
                ) : (
                  filteredUsers.map((user) => (
                    <div key={user.id} className="flex items-center gap-3">
                      {user.avatarUrl ? (
                        <Image
                          src={user.avatarUrl}
                          alt={user.name}
                          width={64}
                          height={64}
                          className="w-16 h-16 rounded-full object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-[#F7F7F7] border border-[#DCDEDD] flex items-center justify-center text-sm font-semibold text-[#0F172A]">
                          {getInitials(user.name)}
                        </div>
                      )}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="text-gray-900 text-lg font-bold">
                            {user.name}
                          </p>
                          <span className="badge-expert px-2 py-1 rounded-md text-xs font-semibold">
                            {user.role}
                          </span>
                        </div>
                        <p className="text-gray-900 text-sm font-normal mt-1">
                          {user.email}
                        </p>
                      </div>
                      <button className="border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2">
                        <Eye className="w-4 h-4 text-gray-900" />
                        <span className="text-gray-900 text-sm font-medium">
                          Details
                        </span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Latest Exams */}
          <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-gray-900 text-lg font-bold ml-5">
                Latest Exams
              </h3>
              <button className="text-sm px-3 py-1 rounded-lg hover:brightness-110 transition-all duration-300 mr-2">
                <span className="text-[#EF3F09] text-sm font-medium">
                  View All
                </span>
              </button>
            </div>
            <div className="bg-white rounded-[20px] px-4 pt-6 pb-4">
              <div className="space-y-6">
                {filteredExams.length === 0 ? (
                  <div className="text-sm text-gray-500">No exams found.</div>
                ) : (
                  filteredExams.map((exam, index) => {
                    const visual =
                      examVisuals[index % examVisuals.length] ?? examVisuals[0];
                    return (
                      <div key={exam.id} className="flex items-center gap-3">
                        <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                          <div
                            className={`w-full h-full absolute ${visual.bgColor} rounded-[22px]`}
                          />
                          {visual.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-gray-900 text-lg font-bold">
                              {exam.name}
                            </p>
                          </div>
                          <p className="text-[#EF3F09] text-sm font-medium">
                            Ended: {formatExamDate(exam.endedAt)}
                          </p>
                          <p className="text-gray-500 text-xs">
                            Subject: {exam.subjectName}
                          </p>
                        </div>
                        <button className="border border-[#DCDEDD] rounded-xl hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 py-2 px-3 flex items-center justify-center gap-2">
                          <Eye className="w-4 h-4 text-gray-900" />
                          <span className="text-gray-900 text-sm font-medium">
                            Details
                          </span>
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </MotionSection>
    </>
  );
}
