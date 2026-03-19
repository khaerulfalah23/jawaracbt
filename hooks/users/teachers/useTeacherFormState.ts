"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { TeacherGender } from "@/types/users/teachers";

export type TeacherFormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  gender: TeacherGender | "";
  photo: File | null;
};

export type TeacherFormErrors = Partial<
  Record<"name" | "email" | "password" | "confirmPassword" | "gender", string>
>;

type UseTeacherFormStateOptions = {
  initialValues: TeacherFormValues;
  initialPhotoUrl?: string | null;
};

export function useTeacherFormState({
  initialValues,
  initialPhotoUrl = null,
}: UseTeacherFormStateOptions) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const initialValuesRef = useRef(initialValues);
  const [formData, setFormData] = useState<TeacherFormValues>(initialValues);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    initialPhotoUrl,
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGenderChange = (gender: TeacherGender) => {
    setFormData((prev) => ({
      ...prev,
      gender,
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
    setPhotoRemoved(true);

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const handlePhotoInputClick = () => {
    photoInputRef.current?.click();
  };

  const resetForm = (nextValues?: TeacherFormValues) => {
    const values = nextValues ?? initialValuesRef.current;
    setFormData(values);
    setPhotoPreview(initialPhotoUrl);
    setPhotoError(null);
    setPhotoRemoved(false);

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const hasChanges = () => {
    const initial = initialValuesRef.current;
    return (
      formData.name !== initial.name ||
      formData.email !== initial.email ||
      formData.password.length > 0 ||
      formData.confirmPassword.length > 0 ||
      formData.gender !== initial.gender ||
      Boolean(formData.photo) ||
      photoRemoved
    );
  };

  return {
    formData,
    setFormData,
    photoPreview,
    photoError,
    photoRemoved,
    photoInputRef,
    handleInputChange,
    handleGenderChange,
    handlePhotoChange,
    handleRemovePhoto,
    handlePhotoInputClick,
    resetForm,
    hasChanges,
  };
}
