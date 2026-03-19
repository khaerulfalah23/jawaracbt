export type GenerateTopicInput = {
  language?: "English" | "Indonesia";
  seed?: string;
  about?: string;
};

export type GenerateTopicData = {
  name: string;
  about: string;
};

export type GenerateTopicResult =
  | {
      success: true;
      data: GenerateTopicData;
    }
  | {
      success: false;
      message: string;
    };
