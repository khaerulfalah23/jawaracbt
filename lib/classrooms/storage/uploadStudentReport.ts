"use client";

import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024;

const createFileName = (classroomId: string, studentId: string) => {
  const uniqueId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `reports/${classroomId}/${studentId}/${uniqueId}.pdf`;
};

export async function uploadStudentReport(
  file: File,
  classroomId: string,
  studentId: string,
) {
  if (file.size > MAX_BYTES) {
    throw new Error("PDF size must be less than 5MB.");
  }

  const extension = file.name.split(".").pop()?.toLowerCase();
  const isPdf = file.type === "application/pdf" || extension === "pdf";
  if (!isPdf) {
    throw new Error("Only PDF files are allowed.");
  }

  const supabase = createClient();
  const fileName = createFileName(classroomId, studentId);

  const { data, error } = await supabase.storage
    .from("report-files")
    .upload(fileName, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (error || !data?.path) {
    throw new Error(error?.message ?? "Failed to upload student report.");
  }

  return data.path;
}
