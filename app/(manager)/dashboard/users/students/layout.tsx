import React from "react";
import type { Metadata } from "next";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";

export const metadata: Metadata = {
  title: "Students",
};

export default function StudentsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShellServer sidebarActive={{ users: true, usersStudents: true }}>
      {children}
    </DashboardShellServer>
  );
}
