export type StudentGender = "male" | "female";

export type CreateStudentInput = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: StudentGender;
  photoPath?: string;
};

export type CreateStudentPayload = Omit<
  CreateStudentInput,
  "confirmPassword"
>;

export type CreateStudentResult =
  | {
      success: true;
      studentId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof CreateStudentInput, string>>;
    };

export type StudentListItem = {
  id: string;
  name: string;
  email: string;
  program: string;
  grade: string;
  avatarUrl: string | null;
};

export type StudentDetailInfo = {
  id: string;
  fullName: string;
  email: string;
  userId: string;
  gender: string;
  enrollmentStatus: "active" | "inactive";
  gpa: string;
  enrollmentDate: string;
  updatedAt: string;
  photoUrl: string | null;
};

export type StudentDetailStats = {
  enrolledClasses: number;
  subjectsEnrolled: number;
  completedExams: number;
  averageGrade: number;
};

export type StudentAssignedClassroom = {
  id: string;
  name: string;
  totalStudents: number;
  imageUrl: string | null;
};

export type StudentDetailResult = {
  info: StudentDetailInfo;
  stats: StudentDetailStats;
  classroom: StudentAssignedClassroom | null;
};

export type GetStudentDetailInput = {
  studentId: string;
};

export type GetStudentDetailResult =
  | {
      success: true;
      data: StudentDetailResult;
    }
  | {
      success: false;
      message: string;
    };

export type UpdateStudentInput = {
  studentId: string;
  name: string;
  email: string;
  password?: string;
  confirmPassword?: string;
  gender: StudentGender;
  photoPath?: string | null;
};

export type UpdateStudentPayload = Omit<
  UpdateStudentInput,
  "confirmPassword"
>;

export type UpdateStudentResult =
  | {
      success: true;
      studentId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof UpdateStudentInput, string>>;
    };

export type DeleteStudentInput = {
  studentId: string;
};

export type DeleteStudentResult =
  | {
      success: true;
      studentId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };
