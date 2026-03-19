"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MotionSection from "@/components/dashboard/shared/MotionSection";
import Toast from "@/components/modals/Toast";
import UnassignModal from "@/components/modals/UnassignModal";
import ManageStudentModal from "@/components/modals/ManageStudentModal";
import { ClassroomDetailHeader } from "@/components/classrooms/detail/ClassroomDetailHeader";
import {
  ClassroomDetailTabs,
  type ClassroomDetailTab,
} from "@/components/classrooms/detail/ClassroomDetailTabs";
import { useClassroomDetail } from "@/hooks/classrooms/useClassroomDetail";
import { useUpdateClassroomStudent } from "@/hooks/classrooms/useUpdateClassroomStudent";
import { useUnassignStudentFromClassroom } from "@/hooks/classrooms/useUnassignStudentFromClassroom";
import { useUnassignSubjectFromClassroom } from "@/hooks/classrooms/useUnassignSubjectFromClassroom";
import type { LucideIcon } from "lucide-react";
import type {
  ClassroomDetailStats,
  ClassroomDetailStudent,
} from "@/types/classrooms";
import { BookOpen, Trophy, UserMinus, Users } from "lucide-react";

type ClassroomDetailClientProps = {
  classroomId?: string;
  basePath?: string;
  showStats?: boolean;
  showEdit?: boolean;
  showActions?: boolean;
  subjectActionVariant?: "unassign" | "edit" | "download";
  subjectEditBasePath?: string;
  subjectExamsBasePath?: string;
  manageExamsEnabled?: boolean;
  manageExamsLabel?: string;
};

export function ClassroomDetailClient({
  classroomId,
  basePath = "/dashboard/schools/classrooms",
  showStats = true,
  showEdit = true,
  showActions = true,
  subjectActionVariant = "unassign",
  subjectEditBasePath = "/dashboard/schools/subjects",
  subjectExamsBasePath = "/dashboard/schools/subjects",
  manageExamsEnabled = true,
  manageExamsLabel = "Manage Exams",
}: ClassroomDetailClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<ClassroomDetailTab>("subjects");
  const [unassignTarget, setUnassignTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [unassignStudentTarget, setUnassignStudentTarget] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [manageStudentTarget, setManageStudentTarget] =
    useState<ClassroomDetailStudent | null>(null);
  const { data, isLoading, isError, error } = useClassroomDetail(classroomId);
  const { submit, isUnassigning, toast, closeToast } =
    useUnassignSubjectFromClassroom();
  const {
    submit: submitStudent,
    isUnassigning: isUnassigningStudent,
    toast: studentToast,
    closeToast: closeStudentToast,
  } = useUnassignStudentFromClassroom();
  const {
    submit: submitStudentUpdate,
    isSubmitting: isUpdatingStudent,
    toast: manageStudentToast,
    closeToast: closeManageStudentToast,
  } = useUpdateClassroomStudent();

  const classroomName = data?.name ?? "Classroom";
  const subjects = data?.subjects ?? [];
  const students = data?.students ?? [];
  const stats = data?.stats ?? {
    totalSubjects: 0,
    enrolledStudents: 0,
    passRate: "0%",
  };

  const subjectCountLabel = `${stats.totalSubjects} subjects`;
  const studentCountLabel = `${stats.enrolledStudents} students`;
  const targetClassroomId = data?.id ?? classroomId;

  const handleBack = () => {
    router.push(basePath);
  };

  const handleEdit = () => {
    if (!targetClassroomId) return;
    router.push(`${basePath}/${targetClassroomId}/edit`);
  };

  const handleAssignSubject = () => {
    if (!targetClassroomId) return;
    router.push(
      `/dashboard/schools/classrooms/${targetClassroomId}/assign-subjects-to-classroom`,
    );
  };

  const handleAddStudent = () => {
    if (!targetClassroomId) return;
    router.push(
      `/dashboard/schools/classrooms/${targetClassroomId}/assign-students-to-classroom`,
    );
  };

  const handleCreateChallenge = () => {
    if (!targetClassroomId) return;
    router.push(
      `/dashboard/schools/classrooms/${targetClassroomId}/create-challenge`,
    );
  };

  const handleAssignHomework = () => {
    if (!targetClassroomId) return;
    router.push(
      `/dashboard/schools/classrooms/${targetClassroomId}/assign-homework`,
    );
  };

  const handleManageExams = (subjectId: string) => {
    router.push(`${subjectExamsBasePath}/${subjectId}/exams`);
  };

  const handleEditSubject = (subjectId: string) => {
    router.push(`${subjectEditBasePath}/${subjectId}/edit`);
  };

  const handleUnassignSubject = (subjectId: string, subjectName: string) => {
    setUnassignTarget({ id: subjectId, name: subjectName });
  };

  const handleUnassignConfirm = async () => {
    if (!targetClassroomId || !unassignTarget) return;
    const result = await submit(targetClassroomId, unassignTarget.id);
    if (result?.success) {
      setUnassignTarget(null);
    }
  };

  const handleUnassignStudent = (studentId: string, studentName: string) => {
    setUnassignStudentTarget({ id: studentId, name: studentName });
  };

  const handleUnassignStudentConfirm = async () => {
    if (!targetClassroomId || !unassignStudentTarget) return;
    const result = await submitStudent(
      targetClassroomId,
      unassignStudentTarget.id,
    );
    if (result?.success) {
      setUnassignStudentTarget(null);
    }
  };

  const handleManageStudent = (student: ClassroomDetailStudent) => {
    setManageStudentTarget(student);
  };

  const handleManageStudentSave = async (
    status: ClassroomDetailStudent["status"],
    newReport: File | null,
    options: { clearReport: boolean },
  ) => {
    if (!targetClassroomId || !manageStudentTarget) return false;
    const result = await submitStudentUpdate(
      {
        classroomId: targetClassroomId,
        studentId: manageStudentTarget.id,
        status,
      },
      {
        reportFile: newReport,
        clearReport: options.clearReport,
      },
    );
    if (result?.success) {
      setManageStudentTarget(null);
      return true;
    }
    return false;
  };

  const handleSettings = () => {
    if (!targetClassroomId) return;
    router.push(`/dashboard/schools/classrooms/${targetClassroomId}/settings`);
  };

  return (
    <MotionSection as="main" className="main-content flex-1 p-5">
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
      <Toast
        show={studentToast.show}
        title={studentToast.title}
        message={studentToast.message}
        variant={studentToast.variant}
        onClose={closeStudentToast}
      />
      <Toast
        show={manageStudentToast.show}
        title={manageStudentToast.title}
        message={manageStudentToast.message}
        variant={manageStudentToast.variant}
        onClose={closeManageStudentToast}
      />
      <UnassignModal
        isOpen={Boolean(unassignTarget)}
        entityName={unassignTarget?.name ?? ""}
        entityLabel="subject"
        confirmLabel="Unassign Subject"
        isLoading={isUnassigning}
        icon={<BookOpen />}
        iconBgClassName="bg-red-100"
        onClose={() => setUnassignTarget(null)}
        onConfirm={handleUnassignConfirm}
      />
      <UnassignModal
        isOpen={Boolean(unassignStudentTarget)}
        entityName={unassignStudentTarget?.name ?? ""}
        entityLabel="student"
        confirmLabel="Unassign Student"
        isLoading={isUnassigningStudent}
        icon={<UserMinus />}
        iconBgClassName="bg-red-100"
        onClose={() => setUnassignStudentTarget(null)}
        onConfirm={handleUnassignStudentConfirm}
      />
      {manageStudentTarget ? (
        <ManageStudentModal
          isOpen
          studentName={manageStudentTarget.name}
          currentStatus={manageStudentTarget.status}
          existingReport={
            manageStudentTarget.report
              ? {
                  name: manageStudentTarget.report.name,
                  size: manageStudentTarget.report.size,
                  url: manageStudentTarget.report.url ?? undefined,
                }
              : undefined
          }
          isSubmitting={isUpdatingStudent}
          onClose={() => setManageStudentTarget(null)}
          onSave={handleManageStudentSave}
        />
      ) : null}
      <div className="mx-auto w-full max-w-none">
        {isError ? (
          <div className="bg-white rounded-[20px] p-6 text-sm text-red-600">
            {error instanceof Error
              ? error.message
              : "Failed to load classroom detail."}
          </div>
        ) : null}
        {!isLoading && !isError && data ? (
          <>
            <ClassroomDetailHeader
              classroomName={classroomName}
              photoUrl={data.photoUrl}
              gradeLabel={data.gradeLabel}
              studentCountLabel={studentCountLabel}
              subjectCountLabel={subjectCountLabel}
              onBack={handleBack}
              onEdit={handleEdit}
              showEdit={showEdit}
              classroomsHref={basePath}
            />

            {showStats ? <ClassroomStatsGrid stats={stats} /> : null}

            <div className="bg-[#F7F7F7] rounded-[20px] pt-5 pl-2 pr-2 pb-2 mb-10 sm:mb-[50px] max-w-full lg:max-w-none">
              <div className="mb-4">
                <h3 className="text-brand-dark text-lg font-bold ml-5">
                  Classroom Information
                </h3>
              </div>
              <div className="flex flex-col gap-4 lg:flex-row">
                <ClassroomDetailTabs
                  activeTab={activeTab}
                  onTabChange={setActiveTab}
                  subjects={subjects}
                  students={students}
                  showActions={showActions}
                  subjectActionVariant={subjectActionVariant}
                  manageExamsEnabled={manageExamsEnabled}
                  manageExamsLabel={manageExamsLabel}
                  onAssignSubject={handleAssignSubject}
                  onAssignStudents={handleAddStudent}
                  onCreateChallenge={handleCreateChallenge}
                  onAssignHomework={handleAssignHomework}
                  onManageSettings={handleSettings}
                  onManageExams={handleManageExams}
                  onEditSubject={handleEditSubject}
                  onUnassignSubject={handleUnassignSubject}
                  onUnassignStudent={handleUnassignStudent}
                  onManageStudent={handleManageStudent}
                />
              </div>
            </div>
          </>
        ) : null}
      </div>
    </MotionSection>
  );
}

function ClassroomStatsGrid({ stats }: { stats: ClassroomDetailStats }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
      <StatsCard
        title="Total Subjects"
        value={stats.totalSubjects.toLocaleString()}
        subtitle="Assigned subjects"
        icon={BookOpen}
        iconBg="bg-[#C5E151]"
      />
      <StatsCard
        title="Enrolled Students"
        value={stats.enrolledStudents.toLocaleString()}
        subtitle="Active students"
        icon={Users}
        iconBg="bg-[#82D9D7]"
      />
      <StatsCard
        title="Pass Rate"
        value={stats.passRate}
        subtitle="Overall success rate"
        icon={Trophy}
        iconBg="bg-[#FAAC7B]"
      />
    </div>
  );
}

function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconBg,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  iconBg: string;
}) {
  return (
    <div className="bg-[#F7F7F7] rounded-[20px] pt-5 px-2 pb-2">
      <div className="mb-4">
        <h3 className="text-brand-dark text-lg font-bold ml-5">{title}</h3>
      </div>
      <div className="bg-white rounded-[20px] px-4 pt-4 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-brand-dark text-3xl font-extrabold leading-tight my-2">
              {value}
            </p>
            <p className="text-success text-sm font-medium">{subtitle}</p>
          </div>
          <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
            <div
              className={`w-full h-full absolute ${iconBg} rounded-[22px]`}
            />
            <Icon className="w-6 h-6 text-[#0C1C3C] relative z-10" />
          </div>
        </div>
      </div>
    </div>
  );
}
