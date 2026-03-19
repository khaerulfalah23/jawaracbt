"use client";

import React, { useState, useEffect, useRef } from "react";
import { UserCog, X, CheckCircle, Clock, FileText } from "lucide-react";

// Types
type StudentStatus = "passed" | "in-progress";

interface ExistingReport {
  name: string;
  size: string;
  url?: string;
}

interface ManageStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (
    status: StudentStatus,
    newReport: File | null,
    options: { clearReport: boolean },
  ) => Promise<boolean> | boolean;
  studentName: string;
  currentStatus?: StudentStatus;
  existingReport?: ExistingReport;
  isSubmitting?: boolean;
}

const ManageStudentModal: React.FC<ManageStudentModalProps> = ({
  isOpen,
  onClose,
  onSave,
  studentName,
  currentStatus = "in-progress",
  existingReport,
  isSubmitting = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State
  const [status, setStatus] = useState<StudentStatus>(currentStatus);
  const [currentReport, setCurrentReport] = useState<ExistingReport | null>(
    existingReport ?? null,
  );
  const [clearReport, setClearReport] = useState(false);
  const [newReport, setNewReport] = useState<File | null>(null);
  const [newReportPreview, setNewReportPreview] = useState<{
    name: string;
    size: string;
  } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  // Close modal on ESC key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isSubmitting) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, isSubmitting, onClose]);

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

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isSubmitting) return;
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (file.type !== "application/pdf") {
        setFileError("Please upload a PDF file.");
        e.target.value = "";
        return;
      }

      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        setFileError("File size must be less than 5MB.");
        e.target.value = "";
        return;
      }

      setNewReport(file);
      setNewReportPreview({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      });
      setFileError(null);
    }
  };

  const handleRemoveExistingReport = () => {
    setCurrentReport(null);
    setClearReport(true);
  };

  const handleRemoveNewReport = () => {
    setNewReport(null);
    setNewReportPreview(null);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSave = async () => {
    if (isSubmitting) return;
    const shouldClose = await onSave(status, newReport, {
      clearReport,
    });
    if (shouldClose) {
      onClose();
    }
  };

  if (!isOpen) return null;

  const hasExistingReport = Boolean(currentReport);

  return (
    <div
      className="fixed inset-0 backdrop-blur-sm z-50 flex items-center justify-center"
      onClick={handleBackdropClick}
    >
      <div className="bg-white rounded-[20px] border border-[#DCDEDD] w-full max-w-2xl mx-4 overflow-hidden">
        {/* Modal Header */}
        <div className="p-4 border-b border-[#DCDEDD]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-100 rounded-[12px] flex items-center justify-center">
                <UserCog className="w-6 h-6 text-[#0C1C3C]" />
              </div>
              <div>
                <h3 className="text-brand-dark text-xl font-bold">
                  Manage Student
                </h3>
                <p className="text-brand-dark text-sm font-normal">
                  Update status and upload report for{" "}
                  <span className="font-semibold">{studentName}</span>
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="cursor-pointer w-10 h-10 rounded-full border border-[#DCDEDD] flex items-center justify-center hover:border-[#EF3F09] transition-all duration-200"
            >
              <X className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <form className="space-y-6">
            {/* Student Status Selection */}
            <div>
              <label className="block text-brand-dark text-sm font-semibold mb-2">
                Student Status <span className="text-[#EF3F09]">*</span>
              </label>
              <div className="flex gap-4">
                {/* Passed Option */}
                <label
                  className={`group card flex items-center justify-between w-full min-h-[60px] rounded-[16px] border border-[#DCDEDD] p-4 transition-all duration-300 cursor-pointer ${
                    status === "passed"
                      ? "ring-2 ring-[#EF3F09] ring-offset-2"
                      : ""
                  }`}
                >
                  <div className="flex flex-col items-start gap-3 flex-1">
                    <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                      <div className="w-full h-full absolute bg-green-100 rounded-[22px]"></div>
                      <CheckCircle className="w-6 h-6 text-green-600 relative z-10" />
                    </div>
                    <div className="text-left">
                      <p className="text-brand-dark text-base font-semibold">
                        Passed
                      </p>
                      <p className="text-gray-500 text-sm">
                        Student has completed successfully
                      </p>
                    </div>
                  </div>
                  <div className="relative flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2">
                    <input
                      type="radio"
                      name="status"
                      value="passed"
                      checked={status === "passed"}
                      onChange={() => setStatus("passed")}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                    <div
                      className={`flex size-[18px] rounded-full shadow-sm border transition-all duration-300 ${
                        status === "passed"
                          ? "border-[5px] border-[#EF3F09]"
                          : "border border-[#DCDEDD]"
                      }`}
                    ></div>
                    <p className="text-xs font-semibold">
                      {status === "passed" ? "Selected" : "Select"}
                    </p>
                  </div>
                </label>

                {/* In Progress Option */}
                <label
                  className={`group card flex items-center justify-between w-full min-h-[60px] rounded-[16px] border border-[#DCDEDD] p-4 transition-all duration-300 cursor-pointer ${
                    status === "in-progress"
                      ? "ring-2 ring-[#EF3F09] ring-offset-2"
                      : ""
                  }`}
                >
                  <div className="flex flex-col items-start gap-3 flex-1">
                    <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                      <div className="w-full h-full absolute bg-blue-100 rounded-[22px]"></div>
                      <Clock className="w-6 h-6 text-blue-600 relative z-10" />
                    </div>
                    <div className="text-left">
                      <p className="text-brand-dark text-base font-semibold">
                        In Progress
                      </p>
                      <p className="text-gray-500 text-sm">
                        Student is still working
                      </p>
                    </div>
                  </div>
                  <div className="relative flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2">
                    <input
                      type="radio"
                      name="status"
                      value="in-progress"
                      checked={status === "in-progress"}
                      onChange={() => setStatus("in-progress")}
                      disabled={isSubmitting}
                      className="hidden"
                    />
                    <div
                      className={`flex size-[18px] rounded-full shadow-sm border transition-all duration-300 ${
                        status === "in-progress"
                          ? "border-[5px] border-[#EF3F09]"
                          : "border border-[#DCDEDD]"
                      }`}
                    ></div>
                    <p className="text-xs font-semibold">
                      {status === "in-progress" ? "Selected" : "Select"}
                    </p>
                  </div>
                </label>
              </div>
            </div>

            {/* Current PDF Report (if exists) */}
            {hasExistingReport && currentReport && (
              <div>
                <label className="block text-brand-dark text-sm font-semibold mb-2">
                  Current Report
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={handleRemoveExistingReport}
                    disabled={isSubmitting}
                    className="cursor-pointer absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="w-full p-4 border-2 border-[#DCDEDD] rounded-[16px] bg-gray-50">
                    <div className="flex flex-col gap-3">
                      <div className="w-12 h-12 bg-red-500 rounded-lg flex items-center justify-center mx-auto">
                        <FileText className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 text-center">
                        <h4 className="text-brand-dark text-sm font-semibold break-words">
                          {currentReport.name}
                        </h4>
                        <p className="text-gray-500 text-xs">
                          {currentReport.size}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Upload New PDF Report */}
            <div>
              <label className="block text-brand-dark text-sm font-semibold mb-2">
                Upload New Report (PDF)
              </label>
              <div className="relative">
                <div
                  onClick={() => {
                    if (!isSubmitting) {
                      fileInputRef.current?.click();
                    }
                  }}
                  className="border-2 border-dashed border-[#DCDEDD] rounded-[16px] p-6 hover:border-[#EF3F09] transition-all duration-300 cursor-pointer"
                >
                  <div className="text-center">
                    <FileText className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600 mb-2">
                      Click to upload or drag and drop
                    </p>
                    <p className="text-xs text-gray-400">PDF files up to 5MB</p>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      className="cursor-pointer mt-3 px-4 py-2 border border-[#DCDEDD] rounded-[12px] text-sm font-medium hover:border-[#EF3F09] transition-all duration-300"
                    >
                      Choose PDF File
                    </button>
                  </div>
                </div>

                {/* New PDF Preview (when uploaded) */}
                {newReportPreview && (
                  <div className="relative mt-3">
                    <button
                      type="button"
                      onClick={handleRemoveNewReport}
                      disabled={isSubmitting}
                      className="cursor-pointer absolute top-2 right-2 w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white hover:bg-red-600 transition-colors z-10"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="w-full p-4 border-2 border-[#DCDEDD] rounded-[16px] bg-blue-50">
                      <div className="flex flex-col gap-3">
                        <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mx-auto">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1 text-center">
                          <h4 className="text-brand-dark text-sm font-semibold break-words">
                            {newReportPreview.name}
                          </h4>
                          <p className="text-gray-500 text-xs">
                            {newReportPreview.size}
                          </p>
                          <p className="text-blue-600 text-xs font-medium mt-1">
                            Ready to upload
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <input
                  type="file"
                  name="report"
                  accept=".pdf"
                  disabled={isSubmitting}
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
              </div>
              {fileError ? (
                <p className="mt-2 text-xs text-red-600">{fileError}</p>
              ) : null}
            </div>

            {/* Form Actions */}
            <div className="flex justify-end items-center gap-4 pt-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="cursor-pointer btn-secondary border border-[#DCDEDD] rounded-[16px] hover:rounded-[12px] focus:rounded-[12px] focus:bg-white hover:border-[#EF3F09] focus:border-[#EF3F09] transition-all duration-300 px-6 py-3"
              >
                <span className="text-brand-dark text-base font-medium">
                  Cancel
                </span>
              </button>

              <button
                type="button"
                onClick={handleSave}
                disabled={isSubmitting}
                className="cursor-pointer btn-secondary rounded-[12px] hover:brightness-110 focus:ring-2 focus:ring-[#EF3F09] transition-all duration-300 blue-gradient blue-btn-shadow px-6 py-3"
              >
                <span className="text-brand-white text-base font-semibold">
                  {isSubmitting ? "Saving..." : "Save Changes"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ManageStudentModal;
