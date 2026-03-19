import React from "react";
import type { Metadata } from "next";
import { requirePermission } from "@/lib/auth/permissions/requirePermission";

export const metadata: Metadata = {
  title: {
    template: "%s | JawaraCBT Dashboard",
    default: "Subjects | JawaraCBT Dashboard",
  },
};

export default async function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requirePermission("access.teacher");

  return <div className="antialiased">{children}</div>;
}
