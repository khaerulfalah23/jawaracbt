export type TeacherGender = "male" | "female";

export type CreateTeacherInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: TeacherGender;
  photoPath?: string;
};

export type CreateTeacherPayload = Omit<CreateTeacherInput, "confirmPassword">;

export type CreateTeacherResult =
  | {
      success: true;
      teacherId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof CreateTeacherInput, string>>;
    };

export type UpdateTeacherInput = {
  teacherId: string;
  name: string;
  email: string;
  password?: string;
  confirmPassword?: string;
  gender: TeacherGender;
  photoPath?: string | null;
};

export type UpdateTeacherPayload = Omit<
  UpdateTeacherInput,
  "confirmPassword"
>;

export type UpdateTeacherResult =
  | {
      success: true;
      teacherId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof UpdateTeacherInput, string>>;
    };

export type DeleteTeacherInput = {
  teacherId: string;
};

export type DeleteTeacherResult =
  | {
      success: true;
      teacherId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type TeacherListItem = {
  id: string;
  name: string;
  email: string;
  subjectsCount: number;
  certified: boolean;
  avatarUrl: string | null;
};

export type TeacherDetailInfo = {
  id: string;
  fullName: string;
  email: string;
  gender: string;
  employmentStatus: string;
  certification: string;
  hireDate: string;
  updatedAt: string;
  photoUrl: string | null;
};

export type TeacherDetailStats = {
  totalSubjects: number;
  activeClasses: number;
  totalStudents: number;
  averageRating: number;
};

export type TeacherSubjectSummary = {
  id: string;
  name: string;
  totalExams: number;
  imageUrl: string | null;
};

export type TeacherDetailResult = {
  info: TeacherDetailInfo;
  stats: TeacherDetailStats;
  subjects: TeacherSubjectSummary[];
};
