import type { TopicListItem } from "@/types/topics";
import type { TeacherListItem } from "@/types/users/teachers";

export type CreateSubjectInput = {
  name: string;
  tagline?: string;
  topicId: string;
  teacherId: string;
  about?: string;
  photoPath?: string;
  contentPaths?: string[];
};

export type CreateSubjectResult =
  | {
      success: true;
      subjectId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof CreateSubjectInput, string>>;
    };

export type GetSubjectDetailInput = {
  subjectId: string;
};

export type SubjectDetail = {
  id: string;
  name: string;
  tagline: string;
  about: string;
  photoUrl: string | null;
  contentPaths: string[];
  topicId: string | null;
  teacherId: string | null;
  topic: TopicListItem | null;
  teacher: TeacherListItem | null;
  createdAt: string | null;
  updatedAt: string | null;
};

export type GetSubjectDetailResult =
  | {
      success: true;
      data: SubjectDetail;
    }
  | {
      success: false;
      message: string;
    };

export type UpdateSubjectInput = {
  subjectId: string;
  name: string;
  tagline?: string;
  topicId: string;
  teacherId: string;
  about?: string;
  photoPath?: string | null;
  contentPaths?: string[];
};

export type UpdateSubjectResult =
  | {
      success: true;
      subjectId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof UpdateSubjectInput, string>>;
    };

export type DeleteSubjectInput = {
  subjectId: string;
};

export type DeleteSubjectResult =
  | {
      success: true;
      subjectId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type SubjectFormData = {
  name: string;
  tagline: string;
  topicId: string;
  teacherId: string;
  about: string;
  photo: File | null;
  contentFiles: File[];
};

export type SubjectFormErrors = Partial<
  Record<
    keyof CreateSubjectInput | keyof UpdateSubjectInput,
    string
  >
>;

export type SubjectTeacherSummary = {
  id: string | null;
  name: string;
  email: string;
  avatarUrl: string | null;
};

export type SubjectListItem = {
  id: string;
  name: string;
  description: string;
  imageUrl: string | null;
  category: string;
  teacher: SubjectTeacherSummary;
  createdAt: string | null;
};

export type SubjectsStats = {
  totalSubjects: number;
  activeSubjects: number;
  teachersAssigned: number;
  recentSubjects: number;
};

export type SubjectsSummary = {
  subjects: SubjectListItem[];
  stats: SubjectsStats;
};

export type SubjectStatistics = {
  totalExams: number;
  activeExams: number;
  totalQuestions: number;
  enrolledStudents: number;
  averageScore: number;
};

export type GetSubjectStatisticsInput = {
  subjectId: string;
};

export type GetSubjectStatisticsResult =
  | {
      success: true;
      data: SubjectStatistics;
    }
  | {
      success: false;
      message: string;
    };

export type GetSubjectsInput = {
  topicId?: string | null;
  teacherId?: string | null;
};
