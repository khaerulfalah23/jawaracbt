"use client";

import { useMemo, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useTopics } from "@/hooks/topics/useTopics";
import { useTeachers } from "@/hooks/users/teachers/useTeachers";
import { useUpdateSubject } from "@/hooks/subjects/useUpdateSubject";
import type {
  SubjectDetail,
  SubjectFormData,
  SubjectFormErrors,
  UpdateSubjectInput,
} from "@/types/subjects";
import type { TopicListItem } from "@/types/topics";
import type { TeacherListItem } from "@/types/users/teachers";

type PdfInfo = { name: string; size: string };

const formatSize = (bytes: number) => `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

const getFileName = (path: string) => {
  const parts = path.split("/");
  return parts[parts.length - 1] || "PDF file";
};

const buildContentFingerprint = (paths: string[]) => paths.join("|");

export function useEditSubjectForm(detail: SubjectDetail) {
  const { submit, errors, isSubmitting, toast, closeToast } =
    useUpdateSubject();
  const { data: topicsData, isLoading: isTopicsLoading } = useTopics();
  const { data: teachers = [], isLoading: isTeachersLoading } = useTeachers();
  const topics = topicsData?.topics ?? [];

  const initialValues: SubjectFormData = {
    name: detail.name,
    tagline: detail.tagline,
    topicId: detail.topicId ?? "",
    teacherId: detail.teacherId ?? "",
    about: detail.about,
    photo: null,
    contentFiles: [],
  };

  const initialValuesRef = useRef(initialValues);
  const initialContentRef = useRef(detail.contentPaths);
  const [formData, setFormData] = useState<SubjectFormData>(initialValues);
  const [selectedTopic, setSelectedTopic] = useState<TopicListItem | null>(
    detail.topic,
  );
  const [selectedTeacher, setSelectedTeacher] =
    useState<TeacherListItem | null>(detail.teacher);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    detail.photoUrl,
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [existingContentPaths, setExistingContentPaths] = useState<string[]>(
    detail.contentPaths,
  );
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);

  const pdfInfo = useMemo<PdfInfo[]>(() => {
    const stored = existingContentPaths.map((path) => ({
      name: getFileName(path),
      size: "Stored file",
    }));
    const fresh = formData.contentFiles.map((file) => ({
      name: file.name,
      size: formatSize(file.size),
    }));
    return [...stored, ...fresh];
  }, [existingContentPaths, formData.contentFiles]);

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const previewPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const maxBytes = 2 * 1024 * 1024;
    if (file.size > maxBytes) {
      setPhotoError("Photo size must be less than 2MB.");
      event.target.value = "";
      setFormData((prev) => ({
        ...prev,
        photo: null,
      }));
      setPhotoPreview(null);
      return;
    }

    const allowedExtensions = ["png", "jpg", "jpeg", "webp"];
    const fileExtension = file.name.split(".").pop()?.toLowerCase() ?? "";
    const mimeType = file.type.toLowerCase();
    const hasAllowedExtension = allowedExtensions.includes(fileExtension);
    const hasAllowedMime = [
      "image/png",
      "image/jpg",
      "image/jpeg",
      "image/webp",
    ].includes(mimeType);

    if (!hasAllowedExtension && !hasAllowedMime) {
      setPhotoError("Photo format must be PNG, JPG, JPEG, or WEBP.");
      event.target.value = "";
      setFormData((prev) => ({
        ...prev,
        photo: null,
      }));
      setPhotoPreview(null);
      return;
    }

    setPhotoError(null);
    setPhotoRemoved(false);
    setFormData((prev) => ({
      ...prev,
      photo: file,
    }));

    const reader = new FileReader();
    reader.onloadend = () => {
      setPhotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removePhoto = () => {
    setFormData((prev) => ({
      ...prev,
      photo: null,
    }));
    setPhotoPreview(null);
    setPhotoError(null);
    setPhotoRemoved(true);

    const fileInput = document.getElementById(
      "photo-upload",
    ) as HTMLInputElement | null;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const previewPdf = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length === 0) return;

    const combinedTotal =
      existingContentPaths.length + formData.contentFiles.length + files.length;
    if (combinedTotal > 5) {
      setPdfError("You can upload up to 5 PDF files.");
      event.target.value = "";
      return;
    }

    for (const file of files) {
      const maxBytes = 5 * 1024 * 1024;
      if (file.size > maxBytes) {
        setPdfError("Each PDF must be less than 5MB.");
        event.target.value = "";
        return;
      }

      const extension = file.name.split(".").pop()?.toLowerCase();
      const isPdf =
        file.type === "application/pdf" || extension === "pdf";
      if (!isPdf) {
        setPdfError("Only PDF files are allowed.");
        event.target.value = "";
        return;
      }
    }

    setPdfError(null);
    setFormData((prev) => ({
      ...prev,
      contentFiles: [...prev.contentFiles, ...files],
    }));
    event.target.value = "";
  };

  const removePdf = (index: number) => {
    const existingCount = existingContentPaths.length;
    if (index < existingCount) {
      setExistingContentPaths((prev) =>
        prev.filter((_, idx) => idx !== index),
      );
    } else {
      const nextIndex = index - existingCount;
      setFormData((prev) => ({
        ...prev,
        contentFiles: prev.contentFiles.filter((_, idx) => idx !== nextIndex),
      }));
    }
    setPdfError(null);

    const fileInput = document.getElementById(
      "content-upload",
    ) as HTMLInputElement | null;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleOpenTopicModal = () => {
    if (isTopicsLoading) return;
    setIsTopicModalOpen(true);
  };

  const handleSelectTopic = (topic: TopicListItem) => {
    setSelectedTopic(topic);
    setFormData((prev) => ({
      ...prev,
      topicId: topic.id,
    }));
  };

  const clearTopicSelection = () => {
    setSelectedTopic(null);
    setFormData((prev) => ({
      ...prev,
      topicId: "",
    }));
  };

  const handleOpenTeacherModal = () => {
    if (isTeachersLoading) return;
    setIsTeacherModalOpen(true);
  };

  const handleSelectTeacher = (teacher: TeacherListItem) => {
    setSelectedTeacher(teacher);
    setFormData((prev) => ({
      ...prev,
      teacherId: teacher.id,
    }));
  };

  const clearTeacherSelection = () => {
    setSelectedTeacher(null);
    setFormData((prev) => ({
      ...prev,
      teacherId: "",
    }));
  };

  const handlePhotoInputClick = () => {
    const fileInput = document.getElementById(
      "photo-upload",
    ) as HTMLInputElement | null;
    fileInput?.click();
  };

  const handlePdfInputClick = () => {
    const fileInput = document.getElementById(
      "content-upload",
    ) as HTMLInputElement | null;
    if (existingContentPaths.length + formData.contentFiles.length >= 5) {
      setPdfError("You can upload up to 5 PDF files.");
      return;
    }
    fileInput?.click();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedTagline = formData.tagline.trim();
    const trimmedAbout = formData.about.trim();
    const contentFingerprint = buildContentFingerprint(existingContentPaths);
    const initialFingerprint = buildContentFingerprint(initialContentRef.current);
    const hasContentChanges =
      formData.contentFiles.length > 0 || contentFingerprint !== initialFingerprint;

    const payload: UpdateSubjectInput = {
      subjectId: detail.id,
      name: trimmedName,
      tagline: trimmedTagline ? trimmedTagline : undefined,
      topicId: formData.topicId,
      teacherId: formData.teacherId,
      about: trimmedAbout ? trimmedAbout : undefined,
      photoPath: photoRemoved ? null : undefined,
      contentPaths: hasContentChanges ? existingContentPaths : undefined,
    };

    const result = await submit(
      payload,
      formData.photo,
      formData.contentFiles,
    );

    if (result?.success) {
      return true;
    }

    return false;
  };

  const hasChanges = () => {
    const initial = initialValuesRef.current;
    const contentFingerprint = buildContentFingerprint(existingContentPaths);
    const initialFingerprint = buildContentFingerprint(initialContentRef.current);

    return (
      formData.name !== initial.name ||
      formData.tagline !== initial.tagline ||
      formData.topicId !== initial.topicId ||
      formData.teacherId !== initial.teacherId ||
      formData.about !== initial.about ||
      Boolean(formData.photo) ||
      photoRemoved ||
      formData.contentFiles.length > 0 ||
      contentFingerprint !== initialFingerprint
    );
  };

  return {
    formData,
    errors: errors as SubjectFormErrors,
    isSubmitting,
    toast,
    closeToast,
    topics,
    teachers,
    isTopicsLoading,
    isTeachersLoading,
    selectedTopic,
    selectedTeacher,
    photoPreview,
    pdfInfo,
    photoError,
    pdfError,
    isTopicModalOpen,
    isTeacherModalOpen,
    handleInputChange,
    handleSubmit,
    handlePhotoInputClick,
    handlePdfInputClick,
    previewPhoto,
    removePhoto,
    previewPdf,
    removePdf,
    handleOpenTopicModal,
    handleSelectTopic,
    clearTopicSelection,
    handleOpenTeacherModal,
    handleSelectTeacher,
    clearTeacherSelection,
    setIsTopicModalOpen,
    setIsTeacherModalOpen,
    hasChanges,
  };
}
