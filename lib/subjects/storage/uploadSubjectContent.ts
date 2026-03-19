"use client";

import { createClient } from "@/lib/supabase/client";

const MAX_BYTES = 5 * 1024 * 1024;

const createFileName = () => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `subjects/${crypto.randomUUID()}.pdf`;
  }
  return `subjects/${Date.now()}-${Math.random().toString(16).slice(2)}.pdf`;
};

export async function uploadSubjectContent(file: File) {
  if (file.size > MAX_BYTES) {
    throw new Error("PDF size must be less than 5MB.");
  }

  const extension = file.name.split(".").pop()?.toLowerCase();
  const isPdf =
    file.type === "application/pdf" || extension === "pdf";
  if (!isPdf) {
    throw new Error("Only PDF files are allowed.");
  }

  const supabase = createClient();
  const fileName = createFileName();

  const { data, error } = await supabase.storage
    .from("subject-files")
    .upload(fileName, file, {
      contentType: "application/pdf",
      upsert: false,
    });

  if (error || !data?.path) {
    throw new Error(error?.message ?? "Failed to upload subject content.");
  }

  return data.path;
}
