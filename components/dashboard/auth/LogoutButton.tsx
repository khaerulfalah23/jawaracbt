"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import Toast from "@/components/modals/Toast";
import { createClient } from "@/lib/supabase/client";

type LogoutButtonProps = {
  className: string;
  iconClassName: string;
  textClassName: string;
};

type ToastState = {
  show: boolean;
  title: string;
  message: string;
  variant: "success" | "error";
};

export default function LogoutButton({
  className,
  iconClassName,
  textClassName,
}: LogoutButtonProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);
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
    }, 1800);
    return () => window.clearTimeout(timer);
  }, [toast.show]);

  const handleLogout = async () => {
    if (isSigningOut) return;
    setIsSigningOut(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;

      setToast({
        show: true,
        title: "Logout successful",
        message: "See you again!",
        variant: "success",
      });

      window.setTimeout(() => {
        router.push("/login");
        router.refresh();
      }, 700);
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Logout failed. Please try again.";
      setToast({
        show: true,
        title: "Logout failed",
        message,
        variant: "error",
      });
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <>
      <Toast
        show={toast.show}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={() => setToast((prev) => ({ ...prev, show: false }))}
      />
      <button
        type="button"
        onClick={handleLogout}
        className={`cursor-pointer ${className} ${
          isSigningOut ? "opacity-70 cursor-not-allowed" : ""
        }`}
        disabled={isSigningOut}
      >
        <LogOut
          className={`text-red-600 hover:text-red-500 ${iconClassName}`}
        />
        <span className={`text-red-600 hover:text-red-500 ${textClassName}`}>
          Log Out
        </span>
      </button>
    </>
  );
}
