"use client";

import { useCallback, useRef, useState } from "react";
import type { ChangeEvent } from "react";
import type { SubjectExamFormData } from "@/types/subjects/exams";

const defaultValues: SubjectExamFormData = {
  name: "",
  about: "",
  startedAt: "",
  endedAt: "",
};

type UseSubjectExamFormOptions = {
  initialValues?: SubjectExamFormData;
};

export function useSubjectExamForm({
  initialValues = defaultValues,
}: UseSubjectExamFormOptions = {}) {
  const initialValuesRef = useRef(initialValues);
  const [formData, setFormData] = useState<SubjectExamFormData>(initialValues);

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = event.target;
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    },
    [],
  );

  const resetForm = useCallback((values?: SubjectExamFormData) => {
    const nextValues = values ?? initialValuesRef.current;
    if (values) {
      initialValuesRef.current = values;
    }
    setFormData(nextValues);
  }, []);

  const hasChanges = useCallback(() => {
    const initial = initialValuesRef.current;
    return (
      formData.name !== initial.name ||
      formData.about !== initial.about ||
      formData.startedAt !== initial.startedAt ||
      formData.endedAt !== initial.endedAt
    );
  }, [formData]);

  return {
    formData,
    setFormData,
    handleInputChange,
    resetForm,
    hasChanges,
  };
}
