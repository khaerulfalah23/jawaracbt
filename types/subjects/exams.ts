export type SubjectExamStatus = "active" | "completed" | "closed";
export type SubjectExamQuestionType = "multiple-choice" | "essay";
export type SubjectExamQuestionInputType = "multiple_choice" | "essay";
export type SubjectExamStudentStatus =
  | "completed"
  | "in-progress"
  | "not-started";
export type SubjectExamStudentResult = "passed" | "not-passed" | "pending";

export type SubjectExamItem = {
  id: string;
  title: string;
  status: SubjectExamStatus;
  dueDate: string;
  studentsCount: number;
  startedAt: string | null;
  endedAt: string | null;
  isCompleted?: boolean;
};

export type SubjectExamsSubject = {
  id: string;
  name: string;
  imageUrl: string | null;
  category: string;
  totalExams: number;
  activeExams: number;
};

export type SubjectExamsTeacher = {
  id: string | null;
  name: string;
  email: string;
  photoUrl: string | null;
  highlights: string[];
};

export type SubjectExamsSummary = {
  subject: SubjectExamsSubject;
  teacher: SubjectExamsTeacher | null;
  exams: SubjectExamItem[];
};

export type CreateSubjectExamInput = {
  subjectId: string;
  name: string;
  about?: string;
  startedAt?: string | null;
  endedAt?: string | null;
};

export type UpdateSubjectExamInput = {
  examId: string;
  subjectId: string;
  name: string;
  about?: string;
  startedAt?: string | null;
  endedAt?: string | null;
};

export type CreateSubjectExamResult =
  | {
      success: true;
      examId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof CreateSubjectExamInput, string>>;
    };

export type UpdateSubjectExamResult =
  | {
      success: true;
      examId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof UpdateSubjectExamInput, string>>;
    };

export type SubjectExamFormData = {
  name: string;
  about: string;
  startedAt: string;
  endedAt: string;
};

export type SubjectExamFormErrors = Partial<
  Record<keyof CreateSubjectExamInput | keyof UpdateSubjectExamInput, string>
>;

export type GetSubjectExamsInput = {
  subjectId: string;
  teacherId?: string | null;
  studentId?: string | null;
};

export type SubjectExamDetail = {
  id: string;
  subjectId: string;
  name: string;
  about: string;
  startedAt: string;
  endedAt: string;
};

export type GetSubjectExamDetailInput = {
  examId: string;
};

export type GetSubjectExamDetailResult =
  | {
      success: true;
      data: SubjectExamDetail;
    }
  | {
      success: false;
      message: string;
    };

export type SubjectExamQuestion = {
  id: string;
  number: number;
  type: SubjectExamQuestionType;
  text: string;
  points: number;
};

export type CreateExamQuestionInput = {
  examId: string;
  questionText: string;
  questionType: SubjectExamQuestionInputType;
  points: number;
  timerMinutes: number;
  optionA?: string;
  optionB?: string;
  optionC?: string;
  optionD?: string;
  correctAnswer?: "A" | "B" | "C" | "D" | null;
};

export type CreateExamQuestionResult =
  | {
      success: true;
      questionId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof CreateExamQuestionInput, string>>;
    };

export type UpdateExamQuestionInput = CreateExamQuestionInput & {
  questionId: string;
};

export type UpdateExamQuestionResult =
  | {
      success: true;
      questionId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof UpdateExamQuestionInput, string>>;
    };

export type ExamQuestionDetail = {
  id: string;
  examId: string;
  questionText: string;
  questionType: SubjectExamQuestionInputType;
  points: number;
  timerMinutes: number;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: "A" | "B" | "C" | "D" | null;
};

export type GetExamQuestionDetailInput = {
  questionId: string;
};

export type GetExamQuestionDetailResult =
  | {
      success: true;
      data: ExamQuestionDetail;
    }
  | {
      success: false;
      message: string;
    };

export type DeleteExamQuestionInput = {
  examId: string;
  questionId: string;
};

export type DeleteExamQuestionResult =
  | {
      success: true;
      questionId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type SubjectExamStudent = {
  id: string;
  name: string;
  email: string;
  photoUrl: string | null;
  status: SubjectExamStudentStatus;
  result: SubjectExamStudentResult;
  score: number | null;
};

export type SubjectExamStats = {
  status: SubjectExamStatus;
  totalPoints: number;
  durationLabel: string;
  dueDateLabel: string;
};

export type SubjectExamSubjectInfo = {
  id: string;
  name: string;
  category: string;
  imageUrl: string | null;
  studentsEnrolled: number;
  totalExams: number;
};

export type SubjectExamTeacherInfo = {
  id: string | null;
  name: string;
  email: string;
  photoUrl: string | null;
  achievements: string[];
};

export type SubjectExamOverview = {
  examId: string;
  subjectId: string;
  title: string;
  stats: SubjectExamStats;
  subject: SubjectExamSubjectInfo;
  teacher: SubjectExamTeacherInfo | null;
  questions: SubjectExamQuestion[];
  students: SubjectExamStudent[];
};

export type TakeExamOption = {
  id: string;
  label: "A" | "B" | "C" | "D";
  text: string;
};

export type TakeExamQuestion = {
  id: string;
  text: string;
  type: SubjectExamQuestionInputType;
  points: number;
  timerSeconds: number;
  options: TakeExamOption[];
};

export type TakeExamAnswer = {
  questionId: string;
  selectedOptionId: string | null;
  answerText: string | null;
  startedAt: string | null;
  deadlineAt: string | null;
};

export type TakeExamAttempt = {
  id: string;
  answeredQuestions: number;
  totalQuestions: number;
  isCompleted: boolean;
  completedAt: string | null;
  attemptStartedAt: string | null;
  deadlineAt: string | null;
};

export type TakeExamInfo = {
  examId: string;
  subjectId: string;
  title: string;
  description: string;
  status: SubjectExamStatus;
  durationLabel: string;
  startedAt: string | null;
  endedAt: string | null;
  totalPoints: number;
  subjectName: string;
};

export type TakeExamData = {
  exam: TakeExamInfo;
  questions: TakeExamQuestion[];
  answers: TakeExamAnswer[];
  attempt: TakeExamAttempt | null;
};

export type ExamAnswerOption = {
  id: string;
  label: "A" | "B" | "C" | "D";
  text: string;
  isCorrect: boolean;
  isSelected: boolean;
};

export type ExamAnswerQuestion = {
  id: string;
  number: number;
  type: SubjectExamQuestionInputType;
  text: string;
  points: number;
  options: ExamAnswerOption[];
  studentAnswerText: string | null;
  pointsEarned: number | null;
  isCorrect: boolean | null;
};

export type ExamAnswerAttempt = {
  answeredQuestions: number;
  totalQuestions: number;
  isCompleted: boolean;
  completedAt: string | null;
  attemptStartedAt: string | null;
};

export type ExamAnswerInfo = {
  examId: string;
  subjectId: string;
  title: string;
  description: string;
  subjectName: string;
  totalPoints: number;
  totalDurationSeconds: number;
};

export type ExamAnswerData = {
  exam: ExamAnswerInfo;
  questions: ExamAnswerQuestion[];
  attempt: ExamAnswerAttempt | null;
  student?: {
    id: string;
    name: string;
    email: string;
    avatarUrl: string | null;
  } | null;
};

export type GetExamAnswersInput = {
  examId: string;
  studentId?: string | null;
};

export type GetExamAnswersResult =
  | {
      success: true;
      data: ExamAnswerData;
    }
  | {
      success: false;
      message: string;
    };

export type GradeEssayAnswerInput = {
  examId: string;
  questionId: string;
  studentId: string;
  pointsEarned: number;
};

export type GradeEssayAnswerResult =
  | {
      success: true;
      questionId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof GradeEssayAnswerInput, string>>;
    };

export type GetTakeExamInput = {
  examId: string;
};

export type GetTakeExamResult =
  | {
      success: true;
      data: TakeExamData;
    }
  | {
      success: false;
      message: string;
    };

export type StartExamAttemptInput = {
  examId: string;
};

export type StartExamAttemptResult =
  | {
      success: true;
      attemptId: string;
    }
  | {
      success: false;
      message: string;
    };

export type StartQuestionTimerInput = {
  examId: string;
  questionId: string;
};

export type StartQuestionTimerResult =
  | {
      success: true;
      startedAt: string | null;
      deadlineAt: string | null;
    }
  | {
      success: false;
      message: string;
    };

export type SubmitExamAnswerInput = {
  examId: string;
  questionId: string;
  selectedOptionId?: string | null;
  answerText?: string | null;
};

export type SubmitExamAnswerResult =
  | {
      success: true;
      questionId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof SubmitExamAnswerInput, string>>;
    };

export type CompleteExamAttemptInput = {
  examId: string;
};

export type CompleteExamAttemptResult =
  | {
      success: true;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

export type GetSubjectExamOverviewInput = {
  examId: string;
};

export type GetSubjectExamOverviewResult =
  | {
      success: true;
      data: SubjectExamOverview;
    }
  | {
      success: false;
      message: string;
    };

export type DeleteSubjectExamInput = {
  examId: string;
};

export type DeleteSubjectExamResult =
  | {
      success: true;
      examId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };
