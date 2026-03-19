import { z } from "zod";

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

export const generateTopicSchema = z.object({
  language: z.enum(["English", "Indonesia"]).optional(),
  seed: z.preprocess(
    emptyToUndefined,
    z.string().max(200, "Seed must be 200 characters or less").optional(),
  ),
  about: z.preprocess(
    emptyToUndefined,
    z.string().max(500, "About seed must be 500 characters or less").optional(),
  ),
});

export const generateTopicResponseSchema = z.object({
  name: z
    .string()
    .min(2, "Topic name must be at least 2 characters")
    .max(150, "Topic name must be 150 characters or less"),
  about: z
    .string()
    .min(10, "About must be at least 10 characters")
    .max(2000, "About must be 2000 characters or less"),
});
