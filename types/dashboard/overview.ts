export type DashboardOverviewStats = {
  totalQuestions: number;
  questionsThisMonth: number;
  activeExams: number;
  activeExamsThisWeek: number;
  completionRate: number;
  completionRateDelta: number;
  averageScore: number;
  averageScoreDelta: number;
  totalStudents: number;
  newStudentsThisMonth: number;
};

export type DashboardOverviewUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  avatarUrl: string | null;
};

export type DashboardOverviewExam = {
  id: string;
  name: string;
  endedAt: string | null;
  subjectName: string;
};

export type DashboardOverviewData = {
  stats: DashboardOverviewStats;
  latestUsers: DashboardOverviewUser[];
  latestExams: DashboardOverviewExam[];
};

export type GetDashboardOverviewResult =
  | {
      success: true;
      data: DashboardOverviewData;
    }
  | {
      success: false;
      message: string;
    };
