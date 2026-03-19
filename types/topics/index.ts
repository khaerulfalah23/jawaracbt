export type CreateTopicInput = {
  name: string;
  about?: string;
  photoPath?: string;
};

export type CreateTopicResult =
  | {
      success: true;
      topicId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof CreateTopicInput, string>>;
    };

export type TopicListItem = {
  id: string;
  name: string;
  about: string;
  createdAt: string | null;
  photoUrl: string | null;
};

export type TopicsSummary = {
  topics: TopicListItem[];
  totalSubjects: number;
};

export type TopicDetail = {
  id: string;
  name: string;
  about: string;
  photoUrl: string | null;
  createdAt: string;
  updatedAt: string;
};

export type TopicStatistics = {
  relatedSubjects: number;
  activeExams: number;
  totalQuestions: number;
  studentsEnrolled: number;
};

export type GetTopicDetailInput = {
  topicId: string;
};

export type GetTopicDetailResult =
  | {
      success: true;
      data: TopicDetail;
    }
  | {
      success: false;
      message: string;
    };

export type GetTopicStatisticsInput = {
  topicId: string;
};

export type GetTopicStatisticsResult =
  | {
      success: true;
      data: TopicStatistics;
    }
  | {
      success: false;
      message: string;
    };

export type UpdateTopicInput = {
  topicId: string;
  name: string;
  about?: string;
  photoPath?: string | null;
};

export type UpdateTopicResult =
  | {
      success: true;
      topicId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
      fieldErrors?: Partial<Record<keyof UpdateTopicInput, string>>;
    };

export type DeleteTopicInput = {
  topicId: string;
};

export type DeleteTopicResult =
  | {
      success: true;
      topicId: string;
      message: string;
    }
  | {
      success: false;
      message: string;
    };
