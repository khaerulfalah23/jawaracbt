"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useCreateSubject } from "@/hooks/subjects/useCreateSubject";
import { useTopics } from "@/hooks/topics/useTopics";
import { useTeachers } from "@/hooks/users/teachers/useTeachers";
import type { SubjectFormData, SubjectFormErrors } from "@/types/subjects";
import type { TopicListItem } from "@/types/topics";
import type { TeacherListItem } from "@/types/users/teachers";

type PdfInfo = { name: string; size: string };

export function useSubjectForm() {
  const [formData, setFormData] = useState<SubjectFormData>({
    name: "",
    tagline: "",
    topicId: "",
    teacherId: "",
    about: "",
    photo: null,
    contentFiles: [],
  });
  const [selectedTopic, setSelectedTopic] = useState<TopicListItem | null>(
    null,
  );
  const [selectedTeacher, setSelectedTeacher] =
    useState<TeacherListItem | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [pdfInfo, setPdfInfo] = useState<PdfInfo[]>([]);
  const [isTopicModalOpen, setIsTopicModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const { submit, errors, isSubmitting, toast, closeToast } =
    useCreateSubject();
  const { data: topicsData, isLoading: isTopicsLoading } = useTopics();
  const { data: teachers = [], isLoading: isTeachersLoading } = useTeachers();
  const topics = topicsData?.topics ?? [];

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

    const combined = [...formData.contentFiles, ...files];
    if (combined.length > 5) {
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
      const isPdf = file.type === "application/pdf" || extension === "pdf";
      if (!isPdf) {
        setPdfError("Only PDF files are allowed.");
        event.target.value = "";
        return;
      }
    }

    setPdfError(null);
    setFormData((prev) => ({
      ...prev,
      contentFiles: combined,
    }));

    setPdfInfo(
      combined.map((file) => ({
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
      })),
    );
    event.target.value = "";
  };

  const removePdf = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      contentFiles: prev.contentFiles.filter((_, i) => i !== index),
    }));
    setPdfInfo((prev) => prev.filter((_, i) => i !== index));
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const trimmedTagline = formData.tagline.trim();
    const trimmedAbout = formData.about.trim();

    const result = await submit(
      {
        name: trimmedName,
        tagline: trimmedTagline ? trimmedTagline : undefined,
        topicId: formData.topicId,
        teacherId: formData.teacherId,
        about: trimmedAbout ? trimmedAbout : undefined,
      },
      formData.photo,
      formData.contentFiles,
    );

    if (result?.success) {
      setFormData({
        name: "",
        tagline: "",
        topicId: "",
        teacherId: "",
        about: "",
        photo: null,
        contentFiles: [],
      });
      setSelectedTopic(null);
      setSelectedTeacher(null);
      setPhotoPreview(null);
      setPdfInfo([]);
      setPhotoError(null);
      setPdfError(null);
    }
  };

  const handleGoBack = () => {
    window.history.back();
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
    if (formData.contentFiles.length >= 5) {
      setPdfError("You can upload up to 5 PDF files.");
      return;
    }
    fileInput?.click();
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
    handleGoBack,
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
  };
}
