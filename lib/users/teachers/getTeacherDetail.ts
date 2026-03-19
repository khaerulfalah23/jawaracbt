"use client";

import { createClient } from "@/lib/supabase/client";
import type { TeacherDetailResult } from "@/types/users/teachers";

const SIGNED_URL_TTL_SECONDS = 3600;

const formatDate = (value?: string | null) => {
  if (!value) return "Not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";
  return date.toISOString().split("T")[0];
};

const normalizeGender = (value?: string | null) => {
  if (!value) return "Not set";
  const normalized = value.toLowerCase();
  if (normalized === "male") return "Male";
  if (normalized === "female") return "Female";
  return value;
};

const resolveImageUrl = async (
  supabase: ReturnType<typeof createClient>,
  bucket: string,
  path?: string | null,
) => {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS);

  if (error) return null;
  return data?.signedUrl ?? null;
};

export async function getTeacherDetail(
  teacherId: string,
): Promise<TeacherDetailResult> {
  const supabase = createClient();

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, name, email, gender, photo_url, created_at, updated_at")
    .eq("id", teacherId)
    .single();

  if (profileError || !profile) {
    throw new Error(profileError?.message ?? "Teacher not found.");
  }

  const { data: subjects, error: subjectsError } = await supabase
    .from("subjects")
    .select("id, name, photo_url")
    .eq("teacher_id", teacherId);

  if (subjectsError) {
    throw new Error(subjectsError.message);
  }

  const subjectIds = subjects?.map((subject) => subject.id) ?? [];

  const { data: exams, error: examsError } = subjectIds.length
    ? await supabase
        .from("subject_exams")
        .select("subject_id")
        .in("subject_id", subjectIds)
    : { data: [], error: null };

  if (examsError) {
    throw new Error(examsError.message);
  }

  const examCounts = new Map<string, number>();
  (exams ?? []).forEach((exam) => {
    if (!exam.subject_id) return;
    examCounts.set(
      exam.subject_id,
      (examCounts.get(exam.subject_id) ?? 0) + 1,
    );
  });

  const { data: classSubjects, error: classSubjectsError } = subjectIds.length
    ? await supabase
        .from("class_subjects")
        .select("class_room_id")
        .in("subject_id", subjectIds)
    : { data: [], error: null };

  if (classSubjectsError) {
    throw new Error(classSubjectsError.message);
  }

  const classRoomIds = Array.from(
    new Set(
      (classSubjects ?? [])
        .map((item) => item.class_room_id)
        .filter(Boolean),
    ),
  );

  const { data: classStudents, error: classStudentsError } =
    classRoomIds.length > 0
      ? await supabase
          .from("class_students")
          .select("student_id")
          .in("class_room_id", classRoomIds)
      : { data: [], error: null };

  if (classStudentsError) {
    throw new Error(classStudentsError.message);
  }

  const studentCount = new Set(
    (classStudents ?? [])
      .map((item) => item.student_id)
      .filter(Boolean),
  ).size;

  const photoUrl = await resolveImageUrl(
    supabase,
    "profile-images",
    profile.photo_url,
  );

  const subjectSummaries = await Promise.all(
    (subjects ?? []).map(async (subject) => ({
      id: subject.id,
      name: subject.name ?? "Untitled Subject",
      totalExams: examCounts.get(subject.id) ?? 0,
      imageUrl: await resolveImageUrl(
        supabase,
        "subject-images",
        subject.photo_url,
      ),
    })),
  );

  return {
    info: {
      id: profile.id,
      fullName: profile.name ?? "Unnamed Teacher",
      email: profile.email ?? "",
      gender: normalizeGender(profile.gender),
      employmentStatus: "Active",
      certification: "Not set",
      hireDate: formatDate(profile.created_at),
      updatedAt: formatDate(profile.updated_at),
      photoUrl,
    },
    stats: {
      totalSubjects: subjectIds.length,
      activeClasses: classRoomIds.length,
      totalStudents: studentCount,
      averageRating: 0,
    },
    subjects: subjectSummaries,
  };
}
