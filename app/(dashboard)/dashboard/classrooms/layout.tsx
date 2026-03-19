import React from "react";
import type { Metadata } from "next";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

export const metadata: Metadata = {
  title: {
    template: "%s | JawaraCBT Dashboard",
    default: "Classrooms | JawaraCBT Dashboard",
  },
};

export default async function ClassroomsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePermission("classrooms.view", { redirectTo: "/login" });

  return (
    <div className="antialiased">
      <DashboardShellServer>{children}</DashboardShellServer>
    </div>
  );
}
