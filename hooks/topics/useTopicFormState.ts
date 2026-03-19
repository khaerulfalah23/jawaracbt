"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

export type TopicFormValues = {
  name: string;
  about: string;
  photo: File | null;
};

export type TopicFormErrors = Partial<Record<"name" | "about", string>>;

type UseTopicFormStateOptions = {
  initialValues: TopicFormValues;
  initialPhotoUrl?: string | null;
};

export function useTopicFormState({
  initialValues,
  initialPhotoUrl = null,
}: UseTopicFormStateOptions) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const initialValuesRef = useRef(initialValues);
  const [formData, setFormData] = useState<TopicFormValues>(initialValues);
  const [photoPreview, setPhotoPreview] = useState<string | null>(
    initialPhotoUrl,
  );
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);

  const handleInputChange = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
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
    setPhotoRemoved(true);

    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const handlePhotoInputClick = () => {
    photoInputRef.current?.click();
  };

  const resetForm = (nextValues?: TopicFormValues) => {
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
      formData.about !== initial.about ||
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
    handlePhotoChange,
    handleRemovePhoto,
    handlePhotoInputClick,
    resetForm,
    hasChanges,
  };
}
