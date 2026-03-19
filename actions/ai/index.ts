"use server";

import { generateTopicSchema } from "@/schemas/ai";
import { generateTopic } from "@/lib/ai/generateTopic";
import type { GenerateTopicInput, GenerateTopicResult } from "@/types/ai";

export async function generateTopicAction(
  input: GenerateTopicInput,
): Promise<GenerateTopicResult> {
  const parsed = generateTopicSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    const data = await generateTopic(parsed.data);
    return {
      success: true,
      data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to generate topic.";
    return {
      success: false,
      message,
    };
  }
}
