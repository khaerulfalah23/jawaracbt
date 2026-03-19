"use client";

import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { X, CheckCircle, FileText } from "lucide-react";

// Types
type QuestionType = "multiple_choice" | "essay";
type CorrectAnswer = "A" | "B" | "C" | "D" | null;

export interface QuestionFormData {
  questionText: string;
  questionType: QuestionType;
  points: number;
  timer: number;
  optionA: string;
  optionB: string;
  optionC: string;
  optionD: string;
  correctAnswer: CorrectAnswer;
}

interface QuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: QuestionFormData) => void | Promise<void>;
  mode?: "create" | "edit";
  initialData?: Partial<QuestionFormData>;
  isSubmitting?: boolean;
}

interface QuestionModalContentProps {
  onClose: () => void;
  onSubmit: (data: QuestionFormData) => void | Promise<void>;
  mode: "create" | "edit";
  initialData?: Partial<QuestionFormData>;
  isSubmitting?: boolean;
}

const buildInitialFormData = (
  initialData?: Partial<QuestionFormData>,
): QuestionFormData => ({
  questionText: initialData?.questionText || "",
  questionType: initialData?.questionType || "multiple_choice",
  points: initialData?.points ?? 5,
  timer: initialData?.timer ?? 3,
  optionA: initialData?.optionA || "",
  optionB: initialData?.optionB || "",
  optionC: initialData?.optionC || "",
  optionD: initialData?.optionD || "",
  correctAnswer: initialData?.correctAnswer || null,
});

const QuestionModalContent = ({
  onClose,
  onSubmit,
  mode = "create",
  initialData,
  isSubmitting = false,
}: QuestionModalContentProps) => {
  const initialFormData = useMemo(
    () => buildInitialFormData(initialData),
    [initialData],
  );
  const [formData, setFormData] = useState<QuestionFormData>(initialFormData);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setErrorMessage(null);
  };

  const handleNumberChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: parseInt(value) || 0,
    }));
    setErrorMessage(null);
  };

  const handleQuestionTypeChange = (type: QuestionType) => {
    setFormData((prev) => ({
      ...prev,
      questionType: type,
      correctAnswer: type === "essay" ? null : prev.correctAnswer,
    }));
    setErrorMessage(null);
  };

  const handleCorrectAnswerChange = (answer: CorrectAnswer) => {
    setFormData((prev) => ({
      ...prev,
      correctAnswer: answer,
    }));
    setErrorMessage(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.questionText.trim()) {
      setErrorMessage("Please enter the question text.");
      return;
    }

    if (formData.points < 1 || formData.points > 100) {
      setErrorMessage("Points must be between 1 and 100.");
      return;
    }

    if (formData.timer < 1 || formData.timer > 120) {
      setErrorMessage("Timer must be between 1 and 120 minutes.");
      return;
    }

    if (formData.questionType === "multiple_choice") {
      if (
        !formData.optionA ||
        !formData.optionB ||
        !formData.optionC ||
        !formData.optionD
      ) {
        setErrorMessage("Please fill in all answer options.");
        return;
      }

      if (!formData.correctAnswer) {
        setErrorMessage("Please mark one option as the correct answer.");
        return;
      }
    }

    await Promise.resolve(onSubmit(formData));
  };

  return (
    <div className="bg-white border border-[#DCDEDD] rounded-[20px] p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-brand-dark text-xl font-bold">
            {mode === "create" ? "Create New Question" : "Edit Question"}
          </h2>
          <button
            onClick={onClose}
            className="cursor-pointer p-2 text-gray-400 hover:text-gray-600 transition-colors rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

      <form className="space-y-6" onSubmit={handleSubmit}>
        {/* Modal Body */}
        {/* Question Text */}
        <div>
          <label className="block text-brand-dark text-sm font-semibold mb-2">
            Question Text <span className="text-[#EF3F09]">*</span>
            </label>
            <textarea
              name="questionText"
              value={formData.questionText}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 font-semibold resize-vertical outline-none"
              placeholder="Enter your question text here..."
            />
          </div>

          {errorMessage ? (
            <div className="rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {errorMessage}
            </div>
          ) : null}

          {/* Question Type */}
          <div>
            <label className="block text-brand-dark text-sm font-semibold mb-2">
              Question Type <span className="text-[#EF3F09]">*</span>
            </label>
            <div className="flex gap-4">
              {/* Multiple Choice Option */}
              <label
                className={`group card flex items-center justify-between w-full min-h-[60px] rounded-[16px] border border-[#DCDEDD] p-4 transition-all duration-300 cursor-pointer ${
                  formData.questionType === "multiple_choice"
                    ? "ring-2 ring-[#EF3F09] ring-offset-2"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                    <div className="w-full h-full absolute bg-[#82D9D7] rounded-[22px]"></div>
                    <CheckCircle className="w-6 h-6 text-[#033C4B] relative z-10" />
                  </div>
                  <div className="flex flex-col">
                    <p className="text-brand-dark text-base font-semibold">
                      Multiple Choice
                    </p>
                    <p className="text-gray-500 text-sm">Options A, B, C, D</p>
                  </div>
                </div>
                <div className="relative flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2">
                  <input
                    type="radio"
                    name="questionType"
                    value="multiple_choice"
                    checked={formData.questionType === "multiple_choice"}
                    onChange={() => handleQuestionTypeChange("multiple_choice")}
                    className="hidden"
                  />
                  <div
                    className={`flex size-[18px] rounded-full shadow-sm border transition-all duration-300 ${
                      formData.questionType === "multiple_choice"
                        ? "border-[5px] border-[#EF3F09]"
                        : "border-[#DCDEDD]"
                    }`}
                  ></div>
                  <p className="text-xs font-semibold">
                    {formData.questionType === "multiple_choice"
                      ? "Selected"
                      : "Select"}
                  </p>
                </div>
              </label>

              {/* Essay Option */}
              <label
                className={`group card flex items-center justify-between w-full min-h-[60px] rounded-[16px] border border-[#DCDEDD] p-4 transition-all duration-300 cursor-pointer ${
                  formData.questionType === "essay"
                    ? "ring-2 ring-[#EF3F09] ring-offset-2"
                    : ""
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                    <div className="w-full h-full absolute bg-[#FAAC7B] rounded-[22px]"></div>
                    <FileText className="w-6 h-6 text-[#530000] relative z-10" />
                  </div>
                  <div className="flex flex-col">
                    <p className="text-brand-dark text-base font-semibold">
                      Essay
                    </p>
                    <p className="text-gray-500 text-sm">
                      Open-ended text answer
                    </p>
                  </div>
                </div>
                <div className="relative flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2">
                  <input
                    type="radio"
                    name="questionType"
                    value="essay"
                    checked={formData.questionType === "essay"}
                    onChange={() => handleQuestionTypeChange("essay")}
                    className="hidden"
                  />
                  <div
                    className={`flex size-[18px] rounded-full shadow-sm border transition-all duration-300 ${
                      formData.questionType === "essay"
                        ? "border-[5px] border-[#EF3F09]"
                        : "border-[#DCDEDD]"
                    }`}
                  ></div>
                  <p className="text-xs font-semibold">
                    {formData.questionType === "essay" ? "Selected" : "Select"}
                  </p>
                </div>
              </label>
            </div>
          </div>

          {/* Points and Timer Row */}
          <div className="grid grid-cols-2 gap-4">
            {/* Points */}
            <div>
              <label className="block text-brand-dark text-sm font-semibold mb-2">
                Points <span className="text-[#EF3F09]">*</span>
              </label>
              <input
                type="number"
                name="points"
                value={formData.points}
                onChange={handleNumberChange}
                min="1"
                max="100"
                className="w-full px-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 font-semibold outline-none"
              />
            </div>

            {/* Timer */}
            <div>
              <label className="block text-brand-dark text-sm font-semibold mb-2">
                Timer (minutes) <span className="text-[#EF3F09]">*</span>
              </label>
              <input
                type="number"
                name="timer"
                value={formData.timer}
                onChange={handleNumberChange}
                min="1"
                max="120"
                className="w-full px-4 py-3 border border-[#DCDEDD] rounded-[16px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 font-semibold outline-none"
              />
            </div>
          </div>

          {/* Multiple Choice Options */}
          {formData.questionType === "multiple_choice" && (
            <div>
              <label className="block text-brand-dark text-sm font-semibold mb-2">
                Answer Options
              </label>
              <div className="space-y-3">
                {/* Option A */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700 w-4">
                    A.
                  </span>
                  <input
                    type="text"
                    name="optionA"
                    value={formData.optionA}
                    onChange={handleInputChange}
                    placeholder="Enter option A..."
                    className="flex-1 px-3 py-2 border border-[#DCDEDD] rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
                  />
                  <label
                    className={`group flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border py-2 px-3 cursor-pointer transition-all duration-300 ${
                      formData.correctAnswer === "A"
                        ? "ring-2 ring-green-500 ring-offset-2 bg-green-50 border-green-500"
                        : "border-[#DCDEDD]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="correctAnswer"
                      value="A"
                      checked={formData.correctAnswer === "A"}
                      onChange={() => handleCorrectAnswerChange("A")}
                      className="hidden"
                    />
                    <p
                      className={`text-xs font-semibold ${
                        formData.correctAnswer === "A" ? "text-green-700" : ""
                      }`}
                    >
                      {formData.correctAnswer === "A"
                        ? "✓ Correct Answer"
                        : "Mark as Correct"}
                    </p>
                  </label>
                </div>

                {/* Option B */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700 w-4">
                    B.
                  </span>
                  <input
                    type="text"
                    name="optionB"
                    value={formData.optionB}
                    onChange={handleInputChange}
                    placeholder="Enter option B..."
                    className="flex-1 px-3 py-2 border border-[#DCDEDD] rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
                  />
                  <label
                    className={`group flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border py-2 px-3 cursor-pointer transition-all duration-300 ${
                      formData.correctAnswer === "B"
                        ? "ring-2 ring-green-500 ring-offset-2 bg-green-50 border-green-500"
                        : "border-[#DCDEDD]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="correctAnswer"
                      value="B"
                      checked={formData.correctAnswer === "B"}
                      onChange={() => handleCorrectAnswerChange("B")}
                      className="hidden"
                    />
                    <p
                      className={`text-xs font-semibold ${
                        formData.correctAnswer === "B" ? "text-green-700" : ""
                      }`}
                    >
                      {formData.correctAnswer === "B"
                        ? "✓ Correct Answer"
                        : "Mark as Correct"}
                    </p>
                  </label>
                </div>

                {/* Option C */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700 w-4">
                    C.
                  </span>
                  <input
                    type="text"
                    name="optionC"
                    value={formData.optionC}
                    onChange={handleInputChange}
                    placeholder="Enter option C..."
                    className="flex-1 px-3 py-2 border border-[#DCDEDD] rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
                  />
                  <label
                    className={`group flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border py-2 px-3 cursor-pointer transition-all duration-300 ${
                      formData.correctAnswer === "C"
                        ? "ring-2 ring-green-500 ring-offset-2 bg-green-50 border-green-500"
                        : "border-[#DCDEDD]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="correctAnswer"
                      value="C"
                      checked={formData.correctAnswer === "C"}
                      onChange={() => handleCorrectAnswerChange("C")}
                      className="hidden"
                    />
                    <p
                      className={`text-xs font-semibold ${
                        formData.correctAnswer === "C" ? "text-green-700" : ""
                      }`}
                    >
                      {formData.correctAnswer === "C"
                        ? "✓ Correct Answer"
                        : "Mark as Correct"}
                    </p>
                  </label>
                </div>

                {/* Option D */}
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-700 w-4">
                    D.
                  </span>
                  <input
                    type="text"
                    name="optionD"
                    value={formData.optionD}
                    onChange={handleInputChange}
                    placeholder="Enter option D..."
                    className="flex-1 px-3 py-2 border border-[#DCDEDD] rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 outline-none"
                  />
                  <label
                    className={`group flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border py-2 px-3 cursor-pointer transition-all duration-300 ${
                      formData.correctAnswer === "D"
                        ? "ring-2 ring-green-500 ring-offset-2 bg-green-50 border-green-500"
                        : "border-[#DCDEDD]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="correctAnswer"
                      value="D"
                      checked={formData.correctAnswer === "D"}
                      onChange={() => handleCorrectAnswerChange("D")}
                      className="hidden"
                    />
                    <p
                      className={`text-xs font-semibold ${
                        formData.correctAnswer === "D" ? "text-green-700" : ""
                      }`}
                    >
                      {formData.correctAnswer === "D"
                        ? "✓ Correct Answer"
                        : "Mark as Correct"}
                    </p>
                  </label>
                </div>
              </div>
            </div>
          )}
        {/* Modal Footer */}
        <div className="flex justify-end items-center gap-4 pt-6 mt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="cursor-pointer px-6 py-3 border border-[#DCDEDD] rounded-[16px] font-medium hover:border-[#EF3F09] transition-all duration-300 text-[#0C1C3C] disabled:opacity-70 disabled:cursor-not-allowed"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="cursor-pointer px-6 py-3 bg-[#EF3F09] text-white rounded-[12px] font-medium hover:bg-[#d63507] transition-all duration-300 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? "Saving..."
              : mode === "create"
                ? "Create Question"
                : "Update Question"}
          </button>
        </div>
      </form>
    </div>
  );
};

const QuestionModal = ({
  isOpen,
  onClose,
  onSubmit,
  mode = "create",
  initialData,
  isSubmitting = false,
}: QuestionModalProps) => {
  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, onClose]);

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleBackdropClick}
    >
      <QuestionModalContent
        mode={mode}
        initialData={initialData}
        onClose={onClose}
        onSubmit={onSubmit}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};

export default QuestionModal;
