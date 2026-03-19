import { z } from "zod";

export const dashboardOverviewStatsSchema = z.object({
  totalQuestions: z.number(),
  questionsThisMonth: z.number(),
  activeExams: z.number(),
  activeExamsThisWeek: z.number(),
  completionRate: z.number(),
  completionRateDelta: z.number(),
  averageScore: z.number(),
  averageScoreDelta: z.number(),
  totalStudents: z.number(),
  newStudentsThisMonth: z.number(),
});

export const dashboardOverviewUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  role: z.string(),
  avatarUrl: z.string().nullable(),
});

export const dashboardOverviewExamSchema = z.object({
  id: z.string(),
  name: z.string(),
  endedAt: z.string().nullable(),
  subjectName: z.string(),
});

export const dashboardOverviewSchema = z.object({
  stats: dashboardOverviewStatsSchema,
  latestUsers: z.array(dashboardOverviewUserSchema),
  latestExams: z.array(dashboardOverviewExamSchema),
});
