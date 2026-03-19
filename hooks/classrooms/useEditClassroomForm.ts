"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useUpdateClassroom } from "@/hooks/classrooms/useUpdateClassroom";
import type {
  ClassroomDetail,
  ClassroomFormData,
  ClassroomFormErrors,
  UpdateClassroomInput,
} from "@/types/classrooms";

export function useEditClassroomForm(detail: ClassroomDetail) {
  const { submit, errors, isSubmitting, toast, closeToast } =
    useUpdateClassroom();

  const initialValues: ClassroomFormData = {
    name: detail.name,
    grade: detail.grade ? String(detail.grade) : "",
    photo: null,
  };

  const initialValuesRef = useRef(initialValues);
  const initialPhotoRef = useRef(detail.photoUrl);
  const [formData, setFormData] = useState<ClassroomFormData>(initialValues);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    detail.photoUrl,
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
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

  const handleRemovePhoto = () => {
    setFormData((prev) => ({
      ...prev,
      photo: null,
    }));
    setPhotoPreview(null);
    setPhotoError(null);
    setPhotoRemoved(Boolean(initialPhotoRef.current));
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const handlePhotoInputClick = () => {
    photoInputRef.current?.click();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedName = formData.name.trim();
    const gradeValue = Number(formData.grade);

    const payload: UpdateClassroomInput = {
      classroomId: detail.id,
      name: trimmedName,
      grade: gradeValue,
      photoPath: photoRemoved ? null : undefined,
    };

    const result = await submit(payload, formData.photo);

    if (result?.success) {
      return true;
    }

    return false;
  };

  const hasChanges = () => {
    const initial = initialValuesRef.current;
    return (
      formData.name !== initial.name ||
      formData.grade !== initial.grade ||
      Boolean(formData.photo) ||
      photoRemoved
    );
  };

  return {
    formData,
    errors: errors as ClassroomFormErrors,
    isSubmitting,
    toast,
    closeToast,
    photoPreview,
    photoError,
    photoInputRef,
    handleInputChange,
    handlePhotoChange,
    handleRemovePhoto,
    handlePhotoInputClick,
    handleSubmit,
    hasChanges,
  };
}
