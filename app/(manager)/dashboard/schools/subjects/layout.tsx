import React from "react";
import type { Metadata } from "next";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";

export const metadata: Metadata = {
  title: "Subjects",
};

export default function SubjectsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShellServer sidebarActive={{ schools: true, schoolsSubjects: true }}>
      {children}
    </DashboardShellServer>
  );
}
