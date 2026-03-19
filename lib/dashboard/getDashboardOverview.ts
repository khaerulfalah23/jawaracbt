import "server-only";

import { unstable_cache } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import type {
  DashboardOverviewData,
  DashboardOverviewExam,
  DashboardOverviewUser,
} from "@/types/dashboard/overview";
import type { SupabaseClient } from "@supabase/supabase-js";

const SIGNED_URL_TTL_SECONDS = 3600;

type RoleRow = {
  id: string;
};

type UserRoleRow = {
  role:
    | {
        name: string | null;
      }
    | {
        name: string | null;
      }[]
    | null;
};

type ProfileRow = {
  id: string;
  name: string | null;
  email: string | null;
  photo_url: string | null;
  roles: UserRoleRow | UserRoleRow[] | null;
};

type ExamRow = {
  id: string;
  name: string | null;
  ended_at: string | null;
  subject:
    | {
        name: string | null;
      }
    | {
        name: string | null;
      }[]
    | null;
};

type ScoreRow = {
  points_earned: number | null;
};

const resolveRelation = <T>(value: T | T[] | null | undefined) => {
  if (!value) return null;
  return Array.isArray(value) ? value[0] ?? null : value;
};

const resolveImageUrl = async (
  supabase: SupabaseClient,
  bucket: string,
  path?: string | null,
) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) return null;
  return data?.signedUrl ?? null;
};

const startOfMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth(), 1);

const startOfLastMonth = (date: Date) =>
  new Date(date.getFullYear(), date.getMonth() - 1, 1);

const toIso = (date: Date) => date.toISOString();

const getAverageScore = (rows: ScoreRow[] | null) => {
  if (!rows || rows.length === 0) return 0;
  const scores = rows
    .map((row) => row.points_earned)
    .filter((value): value is number => typeof value === "number");
  if (scores.length === 0) return 0;
  const total = scores.reduce((sum, value) => sum + value, 0);
  return total / scores.length;
};

const normalizeRoleName = (value: string | null) => {
  if (!value) return "User";
  return value
    .split(" ")
    .map((chunk) => chunk.charAt(0).toUpperCase() + chunk.slice(1))
    .join(" ");
};

const DASHBOARD_OVERVIEW_CACHE_KEY = ["dashboard-overview"];
const DASHBOARD_OVERVIEW_REVALIDATE_SECONDS = 60;

async function getDashboardOverviewImpl(): Promise<DashboardOverviewData> {
  const supabase = createAdminClient();
  const now = new Date();
  const monthStart = startOfMonth(now);
  const lastMonthStart = startOfLastMonth(now);
  const weekStart = new Date(now);
  weekStart.setDate(weekStart.getDate() - 7);

  const nowIso = toIso(now);
  const monthStartIso = toIso(monthStart);
  const lastMonthStartIso = toIso(lastMonthStart);
  const weekStartIso = toIso(weekStart);

  const { data: studentRole, error: studentRoleError } = await supabase
    .from("roles")
    .select("id")
    .eq("name", "student")
    .maybeSingle();

  if (studentRoleError) {
    throw new Error(studentRoleError.message);
  }

  const studentRoleId = (studentRole as RoleRow | null)?.id ?? null;

  const [
    totalQuestionsResult,
    questionsThisMonthResult,
    activeExamsResult,
    activeExamsThisWeekResult,
    totalAttemptsResult,
    completedAttemptsResult,
    lastMonthAttemptsResult,
    lastMonthCompletedResult,
    scoresThisMonthResult,
    scoresLastMonthResult,
    totalStudentsResult,
    newStudentsResult,
    latestUsersResult,
    latestExamsResult,
  ] = await Promise.all([
    supabase.from("exam_questions").select("id", { count: "exact", head: true }),
    supabase
      .from("exam_questions")
      .select("id", { count: "exact", head: true })
      .gte("created_at", monthStartIso),
    supabase
      .from("subject_exams")
      .select("id", { count: "exact", head: true })
      .or(`ended_at.is.null,ended_at.gte.${nowIso}`),
    supabase
      .from("subject_exams")
      .select("id", { count: "exact", head: true })
      .gte("created_at", weekStartIso),
    supabase
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .gte("created_at", monthStartIso),
    supabase
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .gte("created_at", monthStartIso)
      .eq("is_completed", true),
    supabase
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .gte("created_at", lastMonthStartIso)
      .lt("created_at", monthStartIso),
    supabase
      .from("exam_attempts")
      .select("id", { count: "exact", head: true })
      .gte("created_at", lastMonthStartIso)
      .lt("created_at", monthStartIso)
      .eq("is_completed", true),
    supabase
      .from("question_answers")
      .select("points_earned")
      .gte("created_at", monthStartIso),
    supabase
      .from("question_answers")
      .select("points_earned")
      .gte("created_at", lastMonthStartIso)
      .lt("created_at", monthStartIso),
    studentRoleId
      ? supabase
          .from("user_roles")
          .select("user_id", { count: "exact", head: true })
          .eq("role_id", studentRoleId)
      : supabase.from("profiles").select("id", { count: "exact", head: true }),
    studentRoleId
      ? supabase
          .from("user_roles")
          .select("user_id", { count: "exact", head: true })
          .eq("role_id", studentRoleId)
          .gte("created_at", monthStartIso)
      : supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .gte("created_at", monthStartIso),
    supabase
      .from("profiles")
      .select("id, name, email, photo_url, roles:user_roles(role:roles(name))")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("subject_exams")
      .select("id, name, ended_at, subject:subjects(name)")
      .order("created_at", { ascending: false })
      .limit(5),
  ]);

  if (totalQuestionsResult.error) {
    throw new Error(totalQuestionsResult.error.message);
  }
  if (questionsThisMonthResult.error) {
    throw new Error(questionsThisMonthResult.error.message);
  }
  if (activeExamsResult.error) {
    throw new Error(activeExamsResult.error.message);
  }
  if (activeExamsThisWeekResult.error) {
    throw new Error(activeExamsThisWeekResult.error.message);
  }
  if (totalAttemptsResult.error) {
    throw new Error(totalAttemptsResult.error.message);
  }
  if (completedAttemptsResult.error) {
    throw new Error(completedAttemptsResult.error.message);
  }
  if (lastMonthAttemptsResult.error) {
    throw new Error(lastMonthAttemptsResult.error.message);
  }
  if (lastMonthCompletedResult.error) {
    throw new Error(lastMonthCompletedResult.error.message);
  }
  if (scoresThisMonthResult.error) {
    throw new Error(scoresThisMonthResult.error.message);
  }
  if (scoresLastMonthResult.error) {
    throw new Error(scoresLastMonthResult.error.message);
  }
  if (totalStudentsResult.error) {
    throw new Error(totalStudentsResult.error.message);
  }
  if (newStudentsResult.error) {
    throw new Error(newStudentsResult.error.message);
  }
  if (latestUsersResult.error) {
    throw new Error(latestUsersResult.error.message);
  }
  if (latestExamsResult.error) {
    throw new Error(latestExamsResult.error.message);
  }

  const totalAttempts = totalAttemptsResult.count ?? 0;
  const completedAttempts = completedAttemptsResult.count ?? 0;
  const completionRate =
    totalAttempts > 0 ? (completedAttempts / totalAttempts) * 100 : 0;

  const lastMonthAttempts = lastMonthAttemptsResult.count ?? 0;
  const lastMonthCompleted = lastMonthCompletedResult.count ?? 0;
  const lastMonthRate =
    lastMonthAttempts > 0 ? (lastMonthCompleted / lastMonthAttempts) * 100 : 0;

  const averageScore = getAverageScore(
    (scoresThisMonthResult.data ?? []) as ScoreRow[],
  );
  const lastMonthAverageScore = getAverageScore(
    (scoresLastMonthResult.data ?? []) as ScoreRow[],
  );

  const latestUserRows = (latestUsersResult.data ?? []) as ProfileRow[];
  const latestUserAvatars = await Promise.all(
    latestUserRows.map((row) =>
      resolveImageUrl(supabase, "profile-images", row.photo_url),
    ),
  );

  const latestUsers: DashboardOverviewUser[] = latestUserRows.map(
    (row, index) => {
      const roleEntry = resolveRelation(row.roles);
      const roleMeta = resolveRelation(roleEntry?.role ?? null);
      const roleName = normalizeRoleName(roleMeta?.name ?? null);

      return {
        id: row.id,
        name: row.name ?? "Unnamed User",
        email: row.email ?? "-",
        role: roleName,
        avatarUrl: latestUserAvatars[index] ?? null,
      };
    },
  );

  const latestExamRows = (latestExamsResult.data ?? []) as ExamRow[];
  const latestExams: DashboardOverviewExam[] = latestExamRows.map((row) => {
    const subject = resolveRelation(row.subject);
    return {
      id: row.id,
      name: row.name ?? "Untitled Exam",
      endedAt: row.ended_at ?? null,
      subjectName: subject?.name ?? "General",
    };
  });

  return {
    stats: {
      totalQuestions: totalQuestionsResult.count ?? 0,
      questionsThisMonth: questionsThisMonthResult.count ?? 0,
      activeExams: activeExamsResult.count ?? 0,
      activeExamsThisWeek: activeExamsThisWeekResult.count ?? 0,
      completionRate,
      completionRateDelta: completionRate - lastMonthRate,
      averageScore,
      averageScoreDelta: averageScore - lastMonthAverageScore,
      totalStudents: totalStudentsResult.count ?? 0,
      newStudentsThisMonth: newStudentsResult.count ?? 0,
    },
    latestUsers,
    latestExams,
  };
}

export const getDashboardOverview = unstable_cache(
  getDashboardOverviewImpl,
  DASHBOARD_OVERVIEW_CACHE_KEY,
  {
    revalidate: DASHBOARD_OVERVIEW_REVALIDATE_SECONDS,
    tags: ["dashboard-overview"],
  },
);
