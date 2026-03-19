import React from "react";
import DashboardShellServer from "@/components/dashboard/layout/DashboardShellServer";

export default function TeacherDashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <DashboardShellServer>{children}</DashboardShellServer>;
}
