"use client";

import { useState } from "react";
import { useGenerateTopic } from "@/hooks/topics/useGenerateTopic";
import type { GenerateTopicData } from "@/types/ai";

type UseTopicAIPromptOptions = {
  name: string;
  about: string;
  onApply: (data: GenerateTopicData) => void;
};

export function useTopicAIPrompt({
  name,
  about,
  onApply,
}: UseTopicAIPromptOptions) {
  const {
    submit: generateTopic,
    isGenerating,
    error,
    clearError,
  } = useGenerateTopic();
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [aiSeed, setAiSeed] = useState("");
  const [aiAbout, setAiAbout] = useState("");
  const [aiLanguage, setAiLanguage] = useState<"English" | "Indonesia">(
    "English",
  );

  const runGenerate = async (
    seed?: string,
    aboutInput?: string,
    language?: "English" | "Indonesia",
  ) => {
    clearError();
    const result = await generateTopic({
      language,
      seed: seed?.trim() || undefined,
      about: aboutInput?.trim() || undefined,
    });

    if (!result) {
      return false;
    }

    onApply(result);
    return true;
  };

  const openPrompt = () => {
    clearError();
    setAiSeed(name);
    setAiAbout(about);
    setAiLanguage("English");
    setIsPromptOpen(true);
  };

  const closePrompt = () => {
    clearError();
    setIsPromptOpen(false);
  };

  const handleAutoGenerate = async () => {
    const success = await runGenerate(name, about, aiLanguage);
    if (success) {
      setIsPromptOpen(false);
    }
  };

  const handleManualGenerate = async () => {
    const success = await runGenerate(aiSeed, aiAbout, aiLanguage);
    if (success) {
      setIsPromptOpen(false);
    }
  };

  return {
    isPromptOpen,
    aiSeed,
    aiAbout,
    aiLanguage,
    isGenerating,
    aiError: error,
    setAiSeed,
    setAiAbout,
    setAiLanguage,
    openPrompt,
    closePrompt,
    handleAutoGenerate,
    handleManualGenerate,
    clearAiError: clearError,
  };
}
