import React from "react";
import type { Metadata } from "next";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";

export const metadata: Metadata = {
  title: "Topics",
};

export default function TopicsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShellServer sidebarActive={{ schools: true, schoolsTopics: true }}>
      {children}
    </DashboardShellServer>
  );
}
