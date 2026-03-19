"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import Sidebar, { type SidebarActive } from "@/components/dashboard/navigation/Sidebar";
import { Building2, Menu } from "lucide-react";
import type { CurrentUserProfile } from "@/types/users/profile";

type DashboardShellProps = Readonly<{
  children: React.ReactNode;
  sidebarActive?: SidebarActive;
  userRole?: "manager" | "teacher" | "student" | string;
  userPermissions?: string[];
  userProfile?: CurrentUserProfile | null;
}>;

export function DashboardShell({
  children,
  sidebarActive,
  userRole,
  userPermissions,
  userProfile,
}: DashboardShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileOpen]);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        active={sidebarActive}
        role={userRole}
        permissions={userPermissions}
        initialProfile={userProfile}
        className="hidden lg:flex lg:translate-x-0"
      />
      <div className="flex-1 flex flex-col lg:ml-64 min-w-0">
        <div className="sticky top-0 z-30 flex items-center justify-between bg-white/95 backdrop-blur px-4 py-3 border-b border-[#DCDEDD] lg:hidden">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-xl border border-[#DCDEDD] p-2 transition-colors hover:border-[#EF3F09]"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5 text-[#0F172A]" />
          </button>
          <div
            className={`flex flex-row items-center gap-2 transition-opacity duration-200 ${
              mobileOpen ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
            aria-hidden={mobileOpen}
          >
            <div className="w-10 h-10 relative flex items-center justify-center">
              <div className="w-10 h-10 absolute bg-[#EF3F09] rounded-full" />
              <Building2 className="w-7 h-7 text-white relative z-10" />
            </div>
            <h1 className="text-brand text-lg font-bold">JawaraCBT</h1>
          </div>
          <div className="h-9 w-9" aria-hidden />
        </div>
        <AnimatePresence mode="wait">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="flex-1 min-w-0"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {mobileOpen ? (
          <motion.div
            className="fixed inset-0 z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              className="absolute inset-0 bg-black/40"
              onClick={() => setMobileOpen(false)}
              aria-label="Close sidebar"
            />
            <Sidebar
              active={sidebarActive}
              role={userRole}
              permissions={userPermissions}
              initialProfile={userProfile}
              className="translate-x-0"
              onClose={() => setMobileOpen(false)}
              isMobile
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
