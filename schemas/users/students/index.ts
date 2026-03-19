import { z } from "zod";

export const createStudentSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z
      .string()
      .min(8, "Confirm password must be at least 8 characters"),
    gender: z.enum(["male", "female"], {
      message: "Please select a gender",
    }),
    photoPath: z.string().min(1).optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const studentDetailSchema = z.object({
  studentId: z.string().uuid("Invalid student ID"),
});

const emptyToUndefined = (value: unknown) => {
  if (typeof value === "string" && value.trim() === "") {
    return undefined;
  }
  return value;
};

export const updateStudentSchema = z
  .object({
    studentId: z.string().uuid("Invalid student ID"),
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email("Please enter a valid email"),
    password: z.preprocess(
      emptyToUndefined,
      z.string().min(8, "Password must be at least 8 characters").optional(),
    ),
    confirmPassword: z.preprocess(
      emptyToUndefined,
      z
        .string()
        .min(8, "Confirm password must be at least 8 characters")
        .optional(),
    ),
    gender: z.enum(["male", "female"], {
      message: "Please select a gender",
    }),
    photoPath: z.preprocess(
      (value) => (value === "" ? undefined : value),
      z.string().min(1).nullable().optional(),
    ),
  })
  .superRefine((data, ctx) => {
    if (!data.password && !data.confirmPassword) return;

    if (!data.password) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["password"],
        message: "Password is required",
      });
    }

    if (!data.confirmPassword) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Confirm password is required",
      });
    }

    if (
      data.password &&
      data.confirmPassword &&
      data.password !== data.confirmPassword
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["confirmPassword"],
        message: "Passwords do not match",
      });
    }
  });

export const deleteStudentSchema = z.object({
  studentId: z.string().uuid("Invalid student ID"),
});
