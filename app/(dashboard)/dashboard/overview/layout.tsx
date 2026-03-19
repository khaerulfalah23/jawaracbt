import React from "react";
import type { Metadata } from "next";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

export const metadata: Metadata = {
  title: {
    template: "%s | JawaraCBT Dashboard",
    default: "Overview | JawaraCBT Dashboard",
  },
};

export default async function OverviewLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requirePermission("dashboard.view", { redirectTo: "/login" });

  return (
    <div className="antialiased">
      <DashboardShellServer sidebarActive={{ overview: true }}>
        {children}
      </DashboardShellServer>
    </div>
  );
}
