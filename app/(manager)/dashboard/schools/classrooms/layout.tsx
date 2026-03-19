import React from "react";
import type { Metadata } from "next";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";

export const metadata: Metadata = {
  title: "Classrooms",
};

export default function ClassroomsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShellServer
      sidebarActive={{ schools: true, schoolsClassrooms: true }}
    >
      {children}
    </DashboardShellServer>
  );
}
