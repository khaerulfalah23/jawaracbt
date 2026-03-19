"use server";

import {
  createTopicSchema,
  deleteTopicSchema,
  topicDetailSchema,
  topicStatisticsSchema,
  updateTopicSchema,
} from "@/schemas/topics";
import { createTopic } from "@/lib/topics/createTopic";
import { deleteTopic } from "@/lib/topics/deleteTopic";
import { getTopicDetail } from "@/lib/topics/getTopicDetail";
import { getTopicStatistics } from "@/lib/topics/getTopicStatistics";
import { updateTopic } from "@/lib/topics/updateTopic";
import type {
  CreateTopicInput,
  CreateTopicResult,
  DeleteTopicInput,
  DeleteTopicResult,
  GetTopicDetailInput,
  GetTopicDetailResult,
  GetTopicStatisticsInput,
  GetTopicStatisticsResult,
  UpdateTopicInput,
  UpdateTopicResult,
} from "@/types/topics";

const toFieldErrors = <T extends Record<string, unknown>>(errors: {
  fieldErrors: Record<string, string[] | undefined>;
}) => {
  return Object.fromEntries(
    Object.entries(errors.fieldErrors).map(([key, value]) => [
      key,
      value?.[0] ?? "Invalid value",
    ]),
  ) as Partial<Record<keyof T, string>>;
};

export async function createTopicAction(
  input: CreateTopicInput,
): Promise<CreateTopicResult> {
  const parsed = createTopicSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<CreateTopicInput>(parsed.error.flatten()),
    };
  }

  try {
    const topic = await createTopic(parsed.data);
    return {
      success: true,
      topicId: topic.id,
      message: "Topic created successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to create topic.";
    return {
      success: false,
      message,
    };
  }
}

export async function getTopicDetailAction(
  input: GetTopicDetailInput,
): Promise<GetTopicDetailResult> {
  const parsed = topicDetailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid topic ID.",
    };
  }

  try {
    const detail = await getTopicDetail(parsed.data.topicId);
    return {
      success: true,
      data: detail,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load topic detail.";
    return {
      success: false,
      message,
    };
  }
}

export async function getTopicStatisticsAction(
  input: GetTopicStatisticsInput,
): Promise<GetTopicStatisticsResult> {
  const parsed = topicDetailSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid topic ID.",
    };
  }

  try {
    const stats = await getTopicStatistics(parsed.data.topicId);
    const validated = topicStatisticsSchema.safeParse(stats);

    if (!validated.success) {
      return {
        success: false,
        message: "Failed to validate topic statistics.",
      };
    }

    return {
      success: true,
      data: validated.data,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to load topic statistics.";
    return {
      success: false,
      message,
    };
  }
}

export async function updateTopicAction(
  input: UpdateTopicInput,
): Promise<UpdateTopicResult> {
  const parsed = updateTopicSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
      fieldErrors: toFieldErrors<UpdateTopicInput>(parsed.error.flatten()),
    };
  }

  try {
    await updateTopic(parsed.data);
    return {
      success: true,
      topicId: parsed.data.topicId,
      message: "Topic updated successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to update topic.";
    return {
      success: false,
      message,
    };
  }
}

export async function deleteTopicAction(
  input: DeleteTopicInput,
): Promise<DeleteTopicResult> {
  const parsed = deleteTopicSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Validation failed. Please check your inputs.",
    };
  }

  try {
    await deleteTopic(parsed.data.topicId);
    return {
      success: true,
      topicId: parsed.data.topicId,
      message: "Topic deleted successfully.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to delete topic.";
    return {
      success: false,
      message,
    };
  }
}
