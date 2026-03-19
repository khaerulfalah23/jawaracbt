export type CreateClassroomInput = {
  name: string;
  grade: number;
  photoPath?: string;
};

export type CreateClassroomResult =
  | {
      success: true;
      classroomId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof CreateClassroomInput, string>>;
    };

export type UpdateClassroomInput = {
  classroomId: string;
  name: string;
  grade: number;
  photoPath?: string | null;
};

export type UpdateClassroomResult =
  | {
      success: true;
      classroomId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof UpdateClassroomInput, string>>;
    };

export type DeleteClassroomInput = {
  classroomId: string;
};

export type DeleteClassroomResult =
  | {
      success: true;
      classroomId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type ClassroomFormData = {
  name: string;
  grade: string;
  photo: File | null;
};

export type ClassroomFormErrors = Partial<
  Record<keyof CreateClassroomInput | keyof UpdateClassroomInput, string>
>;

export type GetClassroomDetailInput = {
  classroomId: string;
};

export type ClassroomDetailSubject = {
  id: string;
  name: string;
  category: string;
  imageUrl: string | null;
  examsCount: number;
  teacherName: string;
  teacherPhotoUrl: string | null;
  lessonFiles: ClassroomLessonFile[];
};

export type ClassroomLessonFile = {
  name: string;
  path: string;
  url: string;
};

export type ClassroomDetailStudent = {
  id: string;
  name: string;
  photoUrl: string | null;
  status: ClassroomStudentStatus;
  isActive: boolean;
  report?: ClassroomStudentReport;
};

export type ClassroomDetailStats = {
  totalSubjects: number;
  enrolledStudents: number;
  passRate: string;
};

export type ClassroomDetail = {
  id: string;
  name: string;
  grade: number | null;
  gradeLabel: string;
  photoUrl: string | null;
  createdAt: string;
  updatedAt: string;
  stats: ClassroomDetailStats;
  subjects: ClassroomDetailSubject[];
  students: ClassroomDetailStudent[];
};

export type ClassroomStudentStatus = "passed" | "in-progress";

export type ClassroomStudentReport = {
  name: string;
  size: string;
  path: string;
  url?: string | null;
};

export type ClassroomStudentAssignment = {
  id: string;
  name: string;
  email: string;
  photoUrl: string | null;
  isSelected: boolean;
};

export type ClassroomStudentAssignments = {
  classroomId: string;
  classroomName: string;
  gradeLabel: string;
  students: ClassroomStudentAssignment[];
};

export type ClassroomSubjectAssignment = {
  id: string;
  name: string;
  category: string;
  imageUrl: string | null;
  teacherName: string;
  teacherPhotoUrl: string | null;
  isSelected: boolean;
};

export type ClassroomSubjectAssignments = {
  classroomId: string;
  classroomName: string;
  gradeLabel: string;
  subjects: ClassroomSubjectAssignment[];
};

export type GetClassroomStudentAssignmentsInput = {
  classroomId: string;
};

export type GetClassroomStudentAssignmentsResult =
  | {
      success: true;
      data: ClassroomStudentAssignments;
    }
  | {
      success: false;
      message: string;
    };

export type GetClassroomSubjectAssignmentsInput = {
  classroomId: string;
};

export type GetClassroomSubjectAssignmentsResult =
  | {
      success: true;
      data: ClassroomSubjectAssignments;
    }
  | {
      success: false;
      message: string;
    };

export type AssignSubjectsToClassroomInput = {
  classroomId: string;
  subjectIds: string[];
};

export type AssignSubjectsToClassroomResult =
  | {
      success: true;
      classroomId: string;
      assignedCount: number;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type AssignStudentsToClassroomInput = {
  classroomId: string;
  studentIds: string[];
};

export type AssignStudentsToClassroomResult =
  | {
      success: true;
      classroomId: string;
      assignedCount: number;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type UnassignSubjectFromClassroomInput = {
  classroomId: string;
  subjectId: string;
};

export type UnassignSubjectFromClassroomResult =
  | {
      success: true;
      classroomId: string;
      subjectId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type UnassignStudentFromClassroomInput = {
  classroomId: string;
  studentId: string;
};

export type UnassignStudentFromClassroomResult =
  | {
      success: true;
      classroomId: string;
      studentId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type UpdateClassroomStudentInput = {
  classroomId: string;
  studentId: string;
  status: ClassroomStudentStatus;
  reportPath?: string | null;
};

export type UpdateClassroomStudentResult =
  | {
      success: true;
      classroomId: string;
      studentId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type GetClassroomDetailResult =
  | {
      success: true;
      data: ClassroomDetail;
    }
  | {
      success: false;
      message: string;
    };

export type ClassroomListItem = {
  id: string;
  name: string;
  grade: string;
  gradeValue: number | null;
  subjectsCount: number;
  studentsCount: number;
  imageUrl: string | null;
  createdAt: string | null;
};

export type ClassroomsStats = {
  totalClassrooms: number;
  activeClassrooms: number;
  totalStudents: number;
  recentClassrooms: number;
};

export type ClassroomsSummary = {
  classrooms: ClassroomListItem[];
  stats: ClassroomsStats;
};

export type GetClassroomsInput = {
  studentId?: string | null;
  teacherId?: string | null;
};
