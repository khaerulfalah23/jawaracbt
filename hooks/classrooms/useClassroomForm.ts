"use client";

import { useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useCreateClassroom } from "@/hooks/classrooms/useCreateClassroom";
import type {
  ClassroomFormData,
  ClassroomFormErrors,
} from "@/types/classrooms";

export function useClassroomForm() {
  const [formData, setFormData] = useState<ClassroomFormData>({
    name: "",
    grade: "",
    photo: null,
  });
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const { submit, errors, isSubmitting, toast, closeToast } =
    useCreateClassroom();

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

    const result = await submit(
      {
        name: trimmedName,
        grade: gradeValue,
      },
      formData.photo,
    );

    if (result?.success) {
      setFormData({
        name: "",
        grade: "",
        photo: null,
      });
      setPhotoPreview(null);
      setPhotoError(null);
      if (photoInputRef.current) {
        photoInputRef.current.value = "";
      }
      return true;
    }

    return false;
  };

  const hasChanges = () => {
    return (
      formData.name.trim().length > 0 ||
      formData.grade.trim().length > 0 ||
      Boolean(formData.photo)
    );
  };

  return {
    formData,
    setFormData,
    errors: errors as ClassroomFormErrors,
    isSubmitting,
    toast,
    submit,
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
