import "server-only";

import OpenAI from "openai";
import { generateTopicResponseSchema } from "@/schemas/ai";
import type { GenerateTopicData, GenerateTopicInput } from "@/types/ai";

const sanitizeText = (value?: string) => value?.trim() ?? "";

const buildPrompt = (input: GenerateTopicInput) => {
  const seed = sanitizeText(input.seed);
  const about = sanitizeText(input.about);
  const language = input.language ?? "English";

  const lines = [
    "Generate a concise academic topic name and description.",
    "Return ONLY valid JSON with keys: name, about.",
    "Constraints: name <= 150 chars, about 1-2 sentences (<= 2000 chars).",
    `Output language: ${language}.`,
  ];

  if (seed) {
    lines.push(`Seed name: "${seed}"`);
  }

  if (about) {
    lines.push(`Seed description: "${about}"`);
  }

  return lines.join("\n");
};

const extractJson = (value: string) => {
  const trimmed = value.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Invalid AI response format.");
  }
  return trimmed.slice(start, end + 1);
};

const parseLooseText = (raw: string): GenerateTopicData => {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  let name = "";
  let about = "";
  let collectingAbout = false;

  for (const line of lines) {
    const nameMatch = line.match(/^(topic name|topic|name)\s*[:\-]\s*(.+)$/i);
    if (nameMatch) {
      name = nameMatch[2].trim();
      collectingAbout = false;
      continue;
    }

    const aboutMatch = line.match(
      /^(about|description|summary)\s*[:\-]\s*(.+)$/i,
    );
    if (aboutMatch) {
      about = aboutMatch[2].trim();
      collectingAbout = true;
      continue;
    }

    if (collectingAbout) {
      about = about ? `${about} ${line}` : line;
    }
  }

  if (!name && lines.length > 0) {
    name = lines[0];
  }

  if (!about && lines.length > 1) {
    about = lines.slice(1).join(" ");
  }

  return { name, about };
};

const parseResponse = (raw: string): GenerateTopicData => {
  let parsed: unknown;
  try {
    const json = extractJson(raw);
    parsed = JSON.parse(json);
  } catch {
    parsed = parseLooseText(raw);
  }

  const validated = generateTopicResponseSchema.safeParse(parsed);
  if (!validated.success) {
    throw new Error("AI response validation failed.");
  }
  return validated.data;
};

const generateWithOpenAI = async (
  input: GenerateTopicInput,
): Promise<GenerateTopicData> => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured.");
  }

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const prompt = buildPrompt(input);
  const client = new OpenAI({ apiKey });
  const response = await client.chat.completions.create({
    model,
    temperature: 0.7,
    response_format: { type: "json_object" },
    messages: [
      {
        role: "system",
        content: "You are a helpful assistant that outputs strictly valid JSON.",
      },
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = response.choices?.[0]?.message?.content;
  if (!content) {
    throw new Error("OpenAI did not return content.");
  }

  return parseResponse(content);
};

export async function generateTopic(
  input: GenerateTopicInput,
): Promise<GenerateTopicData> {
  return generateWithOpenAI(input);
}
