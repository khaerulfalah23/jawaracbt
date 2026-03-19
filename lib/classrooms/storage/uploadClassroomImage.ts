"use client";

import { createClient } from "@/lib/supabase/client";

const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpg",
  "image/jpeg",
  "image/webp",
]);

const MAX_BYTES = 2 * 1024 * 1024;

const getExtension = (file: File) => {
  const fromMime = file.type.split("/")[1]?.toLowerCase();
  if (fromMime === "jpeg") return "jpg";
  if (fromMime) return fromMime;
  const fromName = file.name.split(".").pop()?.toLowerCase();
  return fromName || "jpg";
};

const createFileName = (extension: string) => {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `classrooms/${crypto.randomUUID()}.${extension}`;
  }
  return `classrooms/${Date.now()}-${Math.random()
    .toString(16)
    .slice(2)}.${extension}`;
};

export async function uploadClassroomImage(file: File) {
  if (file.size > MAX_BYTES) {
    throw new Error("Photo size must be less than 2MB.");
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Only PNG, JPG, JPEG, or WEBP images are allowed.");
  }

  const supabase = createClient();
  const extension = getExtension(file);
  const fileName = createFileName(extension);

  const { data, error } = await supabase.storage
    .from("classroom-images")
    .upload(fileName, file, {
      contentType: file.type,
      upsert: false,
    });

  if (error || !data?.path) {
    throw new Error(error?.message ?? "Failed to upload classroom image.");
  }

  return data.path;
}
