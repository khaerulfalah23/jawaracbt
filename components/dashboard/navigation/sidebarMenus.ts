import type { LucideIcon } from "lucide-react";
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardList,
  FileText,
  Home,
  ListChecks,
  School,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

export type SidebarMenuItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
};

export type ManagerAccordionKey = "users" | "schools" | "analytics";

export type ManagerMenuItem = {
  label: string;
  href?: string;
  icon?: LucideIcon;
  permission?: string;
  activeKey?: string;
  accordionKey?: ManagerAccordionKey;
  children?: ManagerMenuItem[];
};

export type ManagerMenuSection = {
  title: string;
  items: ManagerMenuItem[];
};

export const teacherMenu: SidebarMenuItem[] = [
  { label: "Dashboard", href: "/overview", icon: Home, permission: "dashboard.view" },
  { label: "My Subjects", href: "/subjects", icon: BookOpen, permission: "subjects.view" },
  { label: "My Classrooms", href: "/classrooms", icon: School, permission: "classrooms.view" },
  { label: "Grades", href: "/grades", icon: Award, permission: "grades.view" },
];

export const teacherOtherMenu: SidebarMenuItem[] = [
  { label: "Settings", href: "/settings", icon: Settings, permission: "settings.view" },
  { label: "Reports", href: "/reports", icon: FileText, permission: "reports.view" },
];

export const studentMenu: SidebarMenuItem[] = [
  { label: "Dashboard", href: "/overview", icon: Home, permission: "dashboard.view" },
  { label: "My Classrooms", href: "/classrooms", icon: School, permission: "classrooms.view" },
  { label: "My Exams", href: "/my-exams", icon: ClipboardList, permission: "exams.view" },
  { label: "My Results", href: "/my-results", icon: BarChart3, permission: "results.view" },
  { label: "My Profile", href: "/profile", icon: Users, permission: "profile.view" },
];

export const studentOtherMenu: SidebarMenuItem[] = [
  { label: "Settings", href: "/settings", icon: Settings, permission: "settings.view" },
];

export const managerMenuSections: ManagerMenuSection[] = [
  {
    title: "GENERAL",
    items: [
      {
        label: "Overview",
        href: "/overview",
        icon: Home,
        permission: "dashboard.view",
        activeKey: "overview",
      },
      {
        label: "Users",
        icon: Users,
        accordionKey: "users",
        activeKey: "users",
        children: [
          {
            label: "Teachers",
            href: "/users/teachers",
            permission: "users.teachers.view",
            activeKey: "usersTeachers",
          },
          {
            label: "Students",
            href: "/users/students",
            permission: "users.students.view",
            activeKey: "usersStudents",
          },
        ],
      },
      {
        label: "Schools",
        icon: School,
        accordionKey: "schools",
        activeKey: "schools",
        children: [
          {
            label: "Topics",
            href: "/schools/topics",
            permission: "topics.view",
            activeKey: "schoolsTopics",
          },
          {
            label: "Subjects",
            href: "/schools/subjects",
            permission: "subjects.view",
            activeKey: "schoolsSubjects",
          },
          {
            label: "Classrooms",
            href: "/schools/classrooms",
            permission: "classrooms.view",
            activeKey: "schoolsClassrooms",
          },
        ],
      },
      {
        label: "Projects",
        href: "#",
        icon: ListChecks,
        permission: "projects.view",
        activeKey: "projects",
      },
      {
        label: "Exams",
        href: "#",
        icon: ClipboardList,
        permission: "exams.view",
        activeKey: "exams",
      },
      {
        label: "Grades",
        href: "#",
        icon: Award,
        permission: "grades.view",
        activeKey: "grades",
      },
    ],
  },
  {
    title: "OTHERS",
    items: [
      {
        label: "Analytics",
        icon: BarChart3,
        accordionKey: "analytics",
        activeKey: "analytics",
        children: [
          {
            label: "Sales Reports",
            href: "#",
            permission: "analytics.sales.view",
            activeKey: "analyticsSales",
          },
          {
            label: "Performance Metrics",
            href: "#",
            permission: "analytics.performance.view",
            activeKey: "analyticsPerformance",
          },
        ],
      },
      {
        label: "Settings",
        href: "#",
        icon: Settings,
        permission: "settings.view",
        activeKey: "settings",
      },
      {
        label: "Exam Reports",
        href: "#",
        icon: FileText,
        permission: "reports.view",
        activeKey: "examReports",
      },
      {
        label: "System Security",
        href: "#",
        icon: ShieldCheck,
        permission: "system_security.view",
        activeKey: "systemSecurity",
      },
    ],
  },
];
