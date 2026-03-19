"use client";

import { Award } from "lucide-react";
import type { TakeExamQuestion } from "@/types/subjects/exams";

type TakeExamQuestionCardProps = {
  question: TakeExamQuestion;
  questionNumber: number;
  totalQuestions: number;
  answerText: string;
  selectedOptionId: string | null;
  onSelectOption: (optionId: string) => void;
  onChangeText: (value: string) => void;
  submitLabel: string;
  onSubmit: () => void;
  submitDisabled: boolean;
};

export function TakeExamQuestionCard({
  question,
  questionNumber,
  totalQuestions,
  answerText,
  selectedOptionId,
  onSelectOption,
  onChangeText,
  submitLabel,
  onSubmit,
  submitDisabled,
}: TakeExamQuestionCardProps) {
  const characterCount = answerText.trim().length;

  return (
    <div className="bg-white rounded-[20px]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <span className="text-gray-500 text-sm">
            Question {questionNumber} of {totalQuestions}
          </span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Award className="w-4 h-4 text-orange-500" />
          <span className="text-orange-600 font-medium">
            {question.points} Points
          </span>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-brand-dark text-xl font-semibold mb-4 break-words">
          {question.text}
        </h2>
        {question.type === "multiple_choice" ? (
          <p className="text-gray-600">
            Select the correct answer from the options below.
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        {question.type === "multiple_choice" ? (
          <fieldset className="space-y-3">
            {question.options.map((option) => (
              <label key={option.id} className="block cursor-pointer">
                <input
                  type="radio"
                  name={`question-${question.id}`}
                  value={option.id}
                  checked={selectedOptionId === option.id}
                  onChange={() => onSelectOption(option.id)}
                  className="sr-only peer"
                />
                <div className="flex items-center p-5 border border-[#DCDEDD] rounded-[16px] peer-checked:border-[#EF3F09] peer-checked:bg-red-50 hover:border-[#EF3F09] hover:bg-red-50 transition-all duration-300">
                  <div className="flex size-[20px] rounded-full shadow-sm border-2 border-[#DCDEDD] peer-checked:border-[5px] peer-checked:border-[#EF3F09] transition-all duration-300 mr-4"></div>
                  <span className="text-brand-dark font-semibold text-lg mr-4">
                    {option.label}.
                  </span>
                  <span className="text-brand-dark text-base break-words">
                    {option.text}
                  </span>
                </div>
              </label>
            ))}
          </fieldset>
        ) : (
          <div className="space-y-4">
            <textarea
              value={answerText}
              onChange={(event) => onChangeText(event.target.value)}
              rows={10}
              className="w-full p-4 border border-gray-200 rounded-[12px] focus:border-[#EF3F09] focus:ring-2 focus:ring-red-100 transition-all duration-300 resize-none"
              placeholder="Type your answer here..."
            />
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>Minimum recommended: 200 words</span>
              <span>
                Character count: <span>{characterCount}</span>
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end mt-8 pt-6 border-t border-gray-100">
        <button
          type="button"
          onClick={onSubmit}
          disabled={submitDisabled}
          className={`cursor-pointer px-6 py-3 rounded-[12px] font-medium transition-all duration-300 ${
            submitDisabled
              ? "bg-gray-200 text-gray-500 cursor-not-allowed"
              : question.type === "essay"
                ? "bg-[#EF3F09] text-white hover:bg-[#d63507]"
                : "bg-[#EF3F09] text-white hover:bg-[#d63507]"
          }`}
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
