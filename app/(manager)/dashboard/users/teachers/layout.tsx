import React from "react";
import type { Metadata } from "next";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";

export const metadata: Metadata = {
  title: "Teachers",
};

export default function TeachersLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShellServer sidebarActive={{ users: true, usersTeachers: true }}>
      {children}
    </DashboardShellServer>
  );
}
