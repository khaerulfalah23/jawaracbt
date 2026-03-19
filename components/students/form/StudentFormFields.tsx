"use client";

import type { ChangeEvent } from "react";
import { User } from "lucide-react";
import type { StudentGender } from "@/types/users/students";
import type {
  StudentFormErrors,
  StudentFormValues,
} from "@/hooks/users/students/useStudentFormState";

type StudentFormFieldsProps = {
  formData: StudentFormValues;
  errors: StudentFormErrors;
  mode: "create" | "edit";
  onInputChange: (event: ChangeEvent<HTMLInputElement>) => void;
  onGenderChange: (gender: StudentGender) => void;
};

const genderOptions: Array<{
  value: StudentGender;
  label: string;
  iconBg: string;
  iconColor: string;
}> = [
  {
    value: "male",
    label: "Male",
    iconBg: "#82D9D7",
    iconColor: "#033C4B",
  },
  {
    value: "female",
    label: "Female",
    iconBg: "#FAAC7B",
    iconColor: "#530000",
  },
];

export function StudentFormFields({
  formData,
  errors,
  mode,
  onInputChange,
  onGenderChange,
}: StudentFormFieldsProps) {
  const isEdit = mode === "edit";
  const passwordLabel = isEdit ? "New Password" : "Password";
  const passwordPlaceholder = isEdit
    ? "Enter new password (min 8 characters)"
    : "Create secure password (min 8 characters)";
  const confirmLabel = isEdit ? "Confirm New Password" : "Confirm Password";
  const confirmPlaceholder = isEdit
    ? "Confirm new password"
    : "Confirm your password";

  return (
    <>
      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          Student Name <span className="text-[#EF3F09]">*</span>
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={onInputChange}
          aria-invalid={Boolean(errors.name)}
          className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium ${
            errors.name
              ? "border-red-500 focus:border-red-500"
              : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
          }`}
          placeholder="Enter student's full name"
          required
        />
        {errors.name ? (
          <p className="mt-2 text-xs text-red-600">{errors.name}</p>
        ) : null}
      </div>

      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          Email Address <span className="text-[#EF3F09]">*</span>
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={onInputChange}
          aria-invalid={Boolean(errors.email)}
          className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium ${
            errors.email
              ? "border-red-500 focus:border-red-500"
              : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
          }`}
          placeholder="student@school.edu"
          required
        />
        {errors.email ? (
          <p className="mt-2 text-xs text-red-600">{errors.email}</p>
        ) : null}
      </div>

      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          {passwordLabel}{" "}
          {isEdit ? (
            <span className="text-gray-500 font-normal">
              (leave blank to keep current)
            </span>
          ) : (
            <span className="text-[#EF3F09]">*</span>
          )}
        </label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={onInputChange}
          minLength={8}
          aria-invalid={Boolean(errors.password)}
          className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium ${
            errors.password
              ? "border-red-500 focus:border-red-500"
              : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
          }`}
          placeholder={passwordPlaceholder}
          required={!isEdit}
        />
        {errors.password ? (
          <p className="mt-2 text-xs text-red-600">{errors.password}</p>
        ) : null}
      </div>

      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          {confirmLabel}{" "}
          {!isEdit ? <span className="text-[#EF3F09]">*</span> : null}
        </label>
        <input
          type="password"
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={onInputChange}
          minLength={8}
          aria-invalid={Boolean(errors.confirmPassword)}
          className={`w-full px-4 py-3 border rounded-[16px] focus:bg-white focus:outline-none transition-all duration-300 font-medium ${
            errors.confirmPassword
              ? "border-red-500 focus:border-red-500"
              : "border-[#DCDEDD] hover:border-[#EF3F09] focus:border-[#EF3F09]"
          }`}
          placeholder={confirmPlaceholder}
          required={!isEdit}
        />
        {errors.confirmPassword ? (
          <p className="mt-2 text-xs text-red-600">{errors.confirmPassword}</p>
        ) : null}
      </div>

      <div>
        <label className="block text-brand-dark text-sm font-semibold mb-2">
          Gender <span className="text-[#EF3F09]">*</span>
        </label>
        <div className="flex flex-col gap-4 sm:flex-row">
          {genderOptions.map((option) => {
            const isSelected = formData.gender === option.value;
            return (
              <label
                key={option.value}
                className={`flex items-center justify-between w-full min-h-[60px] rounded-[16px] border p-4 transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? "ring-2 ring-[#EF3F09] ring-offset-2 border-[#EF3F09]"
                    : "border-[#DCDEDD] hover:border-[#EF3F09]"
                }`}
              >
                <input
                  type="radio"
                  name="gender"
                  value={option.value}
                  checked={isSelected}
                  onChange={() => onGenderChange(option.value)}
                  required
                  className="sr-only"
                />
                <div className="flex items-center gap-3">
                  <div className="w-16 h-14 relative flex items-center justify-center rounded-[22px] overflow-hidden">
                    <div
                      className="w-full h-full absolute rounded-[22px]"
                      style={{ backgroundColor: option.iconBg }}
                    />
                    <User
                      className="w-6 h-6 relative z-10"
                      style={{ color: option.iconColor }}
                    />
                  </div>
                  <div className="flex flex-col">
                    <p className="text-brand-dark text-base font-semibold">
                      {option.label}
                    </p>
                  </div>
                </div>
                <div className="relative flex items-center justify-center w-fit h-8 shrink-0 rounded-xl border border-[#DCDEDD] py-2 px-3 gap-2">
                  <div
                    className={`flex size-[18px] rounded-full shadow-sm border transition-all duration-300 ${
                      isSelected
                        ? "border-[5px] border-[#EF3F09]"
                        : "border-[#DCDEDD]"
                    }`}
                  />
                  <p className="text-xs font-semibold">
                    {isSelected ? "Selected" : "Select"}
                  </p>
                </div>
              </label>
            );
          })}
        </div>
        {errors.gender ? (
          <p className="mt-2 text-xs text-red-600">{errors.gender}</p>
        ) : null}
      </div>
    </>
  );
}
