"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import type { LoginValues } from "@/types/auth";
import { signInWithPassword } from "@/lib/auth/session/signInWithPassword";

type ToastState = {
  show: boolean;
  title: string;
  message: string;
  variant: "success" | "error";
};

const TOAST_DURATION_MS = 1800;
const REDIRECT_DELAY_MS = 700;
const FIRST_LOGIN_WINDOW_MS = 60_000;

const getDisplayName = (user: User | null, fallbackEmail: string) => {
  const metadata = user?.user_metadata ?? {};
  const rawName =
    metadata.full_name || metadata.name || metadata.username || "";
  const emailName = fallbackEmail.includes("@")
    ? fallbackEmail.split("@")[0]
    : fallbackEmail;
  const sourceName = rawName || emailName || "User";
  return sourceName.charAt(0).toUpperCase() + sourceName.slice(1);
};

const isFirstLogin = (user: User | null) => {
  if (!user) return false;
  if (!user.last_sign_in_at) return true;
  if (!user.created_at) return false;
  const lastSignIn = new Date(user.last_sign_in_at).getTime();
  const createdAt = new Date(user.created_at).getTime();
  if (Number.isNaN(lastSignIn) || Number.isNaN(createdAt)) return false;
  return Math.abs(lastSignIn - createdAt) <= FIRST_LOGIN_WINDOW_MS;
};

export function useLogin() {
  const router = useRouter();
  const [toast, setToast] = useState<ToastState>({
    show: false,
    title: "",
    message: "",
    variant: "success",
  });

  useEffect(() => {
    if (!toast.show) return;
    const timer = window.setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toast.show]);

  const mutation = useMutation({
    mutationFn: async (values: LoginValues) => {
      const { data, error } = await signInWithPassword({
        email: values.email,
        password: values.password,
      });

      if (error) {
        throw error;
      }

      return { user: data?.user ?? null, email: values.email };
    },
    onSuccess: ({ user, email }) => {
      const displayName = getDisplayName(user, email);
      const greeting = isFirstLogin(user) ? "Welcome" : "Welcome back";

      setToast({
        show: true,
        title: "Login successful",
        message: `${greeting} ${displayName}!`,
        variant: "success",
      });

      window.setTimeout(() => {
        router.push("/dashboard/overview");
        router.refresh();
      }, REDIRECT_DELAY_MS);
    },
    onError: (error) => {
      const message =
        error instanceof Error ? error.message : "Login failed.";
      setToast({
        show: true,
        title: "Login failed",
        message,
        variant: "error",
      });
    },
  });

  const login = async (values: LoginValues) => {
    await mutation.mutateAsync(values);
  };

  const closeToast = () => {
    setToast((prev) => ({ ...prev, show: false }));
  };

  return { login, toast, closeToast, isSubmitting: mutation.isPending };
}
