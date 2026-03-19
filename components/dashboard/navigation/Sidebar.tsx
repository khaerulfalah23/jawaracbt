'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import LogoutButton from '@/components/dashboard/auth/LogoutButton';
import { useCurrentUserProfile } from '@/hooks/users/useCurrentUserProfile';
import type { CurrentUserProfile } from '@/types/users/profile';
import {
  type ManagerAccordionKey,
  type ManagerMenuItem,
  managerMenuSections,
  studentMenu,
  studentOtherMenu,
  teacherMenu,
  teacherOtherMenu,
} from '@/components/dashboard/navigation/sidebarMenus';
import { Building2, ChevronDown, X } from 'lucide-react';

type SidebarProps = {
  basePath?: string;
  className?: string;
  onClose?: () => void;
  isMobile?: boolean;
  role?: 'manager' | 'teacher' | 'student' | string;
  permissions?: string[];
  initialProfile?: CurrentUserProfile | null;
  active?: {
    overview?: boolean;
    users?: boolean;
    usersTeachers?: boolean;
    usersStudents?: boolean;
    schools?: boolean;
    schoolsTopics?: boolean;
    schoolsSubjects?: boolean;
    schoolsClassrooms?: boolean;
    projects?: boolean;
    exams?: boolean;
    grades?: boolean;
    analytics?: boolean;
    analyticsSales?: boolean;
    analyticsPerformance?: boolean;
    settings?: boolean;
    examReports?: boolean;
    systemSecurity?: boolean;
    logout?: boolean;
  };
};

export type SidebarActive = SidebarProps['active'];

export default function Sidebar({
  active,
  basePath = '/dashboard',
  className,
  onClose,
  isMobile = false,
  role,
  permissions,
  initialProfile,
}: SidebarProps) {
  const activeFlags = (active ?? {}) as Record<string, boolean | undefined>;
  const isActiveKey = (key?: string) =>
    key ? Boolean(activeFlags[key]) : false;
  const isUsersSectionActive = Boolean(
    isActiveKey('users') ||
    isActiveKey('usersTeachers') ||
    isActiveKey('usersStudents'),
  );
  const isSchoolsSectionActive = Boolean(
    isActiveKey('schools') ||
    isActiveKey('schoolsTopics') ||
    isActiveKey('schoolsSubjects') ||
    isActiveKey('schoolsClassrooms'),
  );
  const isAnalyticsSectionActive = Boolean(
    isActiveKey('analytics') ||
    isActiveKey('analyticsSales') ||
    isActiveKey('analyticsPerformance'),
  );

  const [accordionOpen, setAccordionOpen] = useState<
    Record<ManagerAccordionKey, boolean>
  >({
    users: isUsersSectionActive,
    schools: isSchoolsSectionActive,
    analytics: isAnalyticsSectionActive,
  });
  const { data: profile, isLoading: isProfileLoading } = useCurrentUserProfile({
    initialData: initialProfile ?? undefined,
  });
  const pathname = usePathname();

  const toDashboardHref = (path: string) =>
    `${basePath}${path.startsWith('/') ? path : `/${path}`}`;

  const roleValue = (role ?? profile?.role ?? 'manager').toLowerCase();
  const roleToRender: 'manager' | 'teacher' | 'student' = roleValue.includes(
    'teacher',
  )
    ? 'teacher'
    : roleValue.includes('student')
      ? 'student'
      : 'manager';
  const roleLabel =
    roleToRender === 'teacher'
      ? 'Teacher Sidebar'
      : roleToRender === 'student'
        ? 'Student Sidebar'
        : 'Manager Sidebar';

  const normalizedPermissions = (permissions ?? []).map((permission) =>
    permission.toLowerCase(),
  );
  const canAccess = (permission?: string) => {
    if (!permission) return true;
    if (normalizedPermissions.length === 0) return true;
    return normalizedPermissions.includes(permission.toLowerCase());
  };
  const visibleTeacherMenu = teacherMenu.filter((item) =>
    canAccess(item.permission),
  );
  const visibleTeacherOtherMenu = teacherOtherMenu.filter((item) =>
    canAccess(item.permission),
  );
  const visibleStudentMenu = studentMenu.filter((item) =>
    canAccess(item.permission),
  );
  const visibleStudentOtherMenu = studentOtherMenu.filter((item) =>
    canAccess(item.permission),
  );

  const resolveHref = (path?: string) => {
    if (!path || path === '#') return '#';
    return toDashboardHref(path);
  };

  const isPathActive = (path: string) => {
    if (!path || path === '#') return false;
    const fullPath = toDashboardHref(path);
    return pathname === fullPath || pathname?.startsWith(`${fullPath}/`);
  };

  const linkBase =
    'flex items-center gap-[10px] px-4 py-3 rounded-[20px] transition-all duration-300 group';
  const inactiveLink = `${linkBase} hover:bg-gray-50`;
  const activeLink = `${linkBase} shadow-lg hover:brightness-110 nav-link-active rounded-[16px] transition-all duration-300 text-sm`;

  const iconBase =
    'w-5 h-5 text-gray-600 group-hover:text-[#EF3F09] transition-colors duration-300';
  const iconActive = 'w-5 h-5 text-white';

  const textBase =
    'text-brand text-base font-medium group-hover:text-[#EF3F09] transition-colors duration-300';
  const textActive = 'text-white text-base font-semibold';

  const childLinkBase =
    'flex items-center px-4 py-3 rounded-[16px] transition-all duration-300 text-sm hover:bg-gray-50';
  const childTextBase =
    'text-brand text-sm font-normal hover:text-[#EF3F09] transition-colors duration-300';

  const activeChild = `${activeLink} rounded-[16px]`;
  const activeChildText = 'text-white text-sm font-semibold';
  const dropdownLabelClassName = `${inactiveLink} cursor-pointer w-full justify-between`;
  const dropdownIconClassName = iconBase;
  const dropdownTextClassName = textBase;
  const dropdownChevronClassName =
    'w-4 h-4 text-gray-600 group-hover:text-[#EF3F09] transition-transform duration-300';

  const topLinkClassName = (isActive: boolean) =>
    isActive ? activeLink : inactiveLink;
  const topIconClassName = (isActive: boolean) =>
    isActive ? iconActive : iconBase;
  const topTextClassName = (isActive: boolean) =>
    isActive ? textActive : textBase;

  const toggleAccordion = (key: ManagerAccordionKey) => {
    setAccordionOpen((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const renderManagerItem = (item: ManagerMenuItem) => {
    if (item.children) {
      const visibleChildren = item.children.filter((child) =>
        canAccess(child.permission),
      );
      if (visibleChildren.length === 0) return null;
      const isOpen = item.accordionKey
        ? accordionOpen[item.accordionKey]
        : false;
      const Icon = item.icon;

      return (
        <div key={item.label}>
          <button
            type='button'
            onClick={() =>
              item.accordionKey && toggleAccordion(item.accordionKey)
            }
            className={dropdownLabelClassName}
            aria-expanded={isOpen}
          >
            <div className='flex items-center gap-[10px]'>
              {Icon ? <Icon className={dropdownIconClassName} /> : null}
              <span className={dropdownTextClassName}>{item.label}</span>
            </div>
            <ChevronDown
              className={[
                dropdownChevronClassName,
                isOpen ? 'rotate-180' : 'rotate-0',
              ].join(' ')}
            />
          </button>

          <div
            className={
              isOpen ? 'pl-6 pt-2 space-y-2' : 'hidden pl-6 pt-2 space-y-2'
            }
          >
            {visibleChildren.map((child) => {
              const isChildActive = isActiveKey(child.activeKey);
              return (
                <Link
                  key={child.label}
                  href={resolveHref(child.href)}
                  className={isChildActive ? activeChild : childLinkBase}
                  aria-current={isChildActive ? 'page' : undefined}
                >
                  <span
                    className={isChildActive ? activeChildText : childTextBase}
                  >
                    {child.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      );
    }

    if (!canAccess(item.permission)) return null;
    const isActive =
      isActiveKey(item.activeKey) ||
      (item.href ? isPathActive(item.href) : false);
    const Icon = item.icon;

    return (
      <Link
        key={item.label}
        href={resolveHref(item.href)}
        className={topLinkClassName(isActive)}
        aria-current={isActive ? 'page' : undefined}
      >
        {Icon ? <Icon className={topIconClassName(isActive)} /> : null}
        <span className={topTextClassName(isActive)}>{item.label}</span>
      </Link>
    );
  };

  const positionClassName = isMobile ? 'absolute' : 'fixed';
  const transitionClassName = isMobile
    ? ''
    : 'transition-transform duration-300';
  const motionProps = isMobile
    ? {
        initial: { x: '-100%', opacity: 0 },
        animate: { x: 0, opacity: 1 },
        exit: { x: '-100%', opacity: 0 },
        transition: { type: 'spring' as const, stiffness: 260, damping: 30 },
      }
    : { initial: false };

  return (
    <motion.aside
      {...motionProps}
      className={[
        'w-64 max-w-[85vw] bg-[#F7F7F7] flex flex-col left-0 top-0 z-50',
        // Fixed height for mobile devices
        'h-full min-h-[100vh] min-h-[100dvh]',
        // Desktop height
        'sm:h-screen sm:h-[100dvh]',
        transitionClassName,
        positionClassName,
        className ?? '',
      ].join(' ')}
    >
      {/* Logo Section */}
      <div className='px-6 py-4 flex-shrink-0'>
        <div className='flex items-center justify-between gap-4'>
          {isMobile ? (
            <motion.div
              layoutId='dashboard-logo'
              className='flex items-center gap-4'
            >
              <div className='w-14 h-14 relative flex items-center justify-center'>
                <div className='w-14 h-14 absolute bg-[#EF3F09] rounded-full' />
                <Building2 className='w-7 h-7 text-white relative z-10' />
              </div>
              <div>
                <h1 className='text-brand text-lg font-bold'>JawaraCBT</h1>
                <p className='text-brand-dark text-xs font-normal'>
                  {roleLabel}
                </p>
              </div>
            </motion.div>
          ) : (
            <div className='flex items-center gap-4'>
              <div className='w-14 h-14 relative flex items-center justify-center'>
                <div className='w-14 h-14 absolute bg-[#EF3F09] rounded-full' />
                <Building2 className='w-7 h-7 text-white relative z-10' />
              </div>
              <div>
                <h1 className='text-brand text-lg font-bold'>JawaraCBT</h1>
                <p className='text-brand-dark text-xs font-normal'>
                  {roleLabel}
                </p>
              </div>
            </div>
          )}
          {onClose ? (
            <button
              type='button'
              onClick={onClose}
              className='cursor-pointer md:hidden rounded-xl border border-[#DCDEDD] p-2 transition-colors hover:border-[#EF3F09]'
              aria-label='Close sidebar'
            >
              <X className='h-4 w-4 text-brand' />
            </button>
          ) : null}
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className='px-6 py-4 space-y-6 overflow-y-auto flex-1'>
        {roleToRender === 'manager' ? (
          <>
            {managerMenuSections.map((section) => (
              <div key={section.title}>
                <h3 className='text-xs font-semibold tracking-widest text-gray-500'>
                  {section.title}
                </h3>
                <div className='space-y-3 mt-3'>
                  {section.items.map(renderManagerItem)}
                  {section.title === 'OTHERS' ? (
                    <LogoutButton
                      className={topLinkClassName(Boolean(active?.logout))}
                      iconClassName={topIconClassName(Boolean(active?.logout))}
                      textClassName={topTextClassName(Boolean(active?.logout))}
                    />
                  ) : null}
                </div>
              </div>
            ))}
          </>
        ) : roleToRender === 'teacher' ? (
          <>
            <div>
              <h3 className='text-xs font-semibold tracking-widest text-gray-500'>
                GENERAL
              </h3>
              <div className='space-y-3 mt-3'>
                {visibleTeacherMenu.map((item) => (
                  <Link
                    key={item.label}
                    href={toDashboardHref(item.href)}
                    className={topLinkClassName(isPathActive(item.href))}
                    aria-current={isPathActive(item.href) ? 'page' : undefined}
                  >
                    <item.icon
                      className={topIconClassName(isPathActive(item.href))}
                    />
                    <span className={topTextClassName(isPathActive(item.href))}>
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className='text-xs font-semibold tracking-widest text-gray-500'>
                OTHERS
              </h3>
              <div className='space-y-3 mt-3'>
                {visibleTeacherOtherMenu.map((item) => (
                  <Link
                    key={item.label}
                    href={toDashboardHref(item.href)}
                    className={topLinkClassName(isPathActive(item.href))}
                    aria-current={isPathActive(item.href) ? 'page' : undefined}
                  >
                    <item.icon
                      className={topIconClassName(isPathActive(item.href))}
                    />
                    <span className={topTextClassName(isPathActive(item.href))}>
                      {item.label}
                    </span>
                  </Link>
                ))}
                <LogoutButton
                  className={topLinkClassName(Boolean(active?.logout))}
                  iconClassName={topIconClassName(Boolean(active?.logout))}
                  textClassName={topTextClassName(Boolean(active?.logout))}
                />
              </div>
            </div>
          </>
        ) : (
          <>
            <div>
              <h3 className='text-xs font-semibold tracking-widest text-gray-500'>
                GENERAL
              </h3>
              <div className='space-y-3 mt-3'>
                {visibleStudentMenu.map((item) => (
                  <Link
                    key={item.label}
                    href={toDashboardHref(item.href)}
                    className={topLinkClassName(isPathActive(item.href))}
                    aria-current={isPathActive(item.href) ? 'page' : undefined}
                  >
                    <item.icon
                      className={topIconClassName(isPathActive(item.href))}
                    />
                    <span className={topTextClassName(isPathActive(item.href))}>
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
            <div>
              <h3 className='text-xs font-semibold tracking-widest text-gray-500'>
                OTHERS
              </h3>
              <div className='space-y-3 mt-3'>
                {visibleStudentOtherMenu.map((item) => (
                  <Link
                    key={item.label}
                    href={toDashboardHref(item.href)}
                    className={topLinkClassName(isPathActive(item.href))}
                    aria-current={isPathActive(item.href) ? 'page' : undefined}
                  >
                    <item.icon
                      className={topIconClassName(isPathActive(item.href))}
                    />
                    <span className={topTextClassName(isPathActive(item.href))}>
                      {item.label}
                    </span>
                  </Link>
                ))}
                <LogoutButton
                  className={topLinkClassName(Boolean(active?.logout))}
                  iconClassName={topIconClassName(Boolean(active?.logout))}
                  textClassName={topTextClassName(Boolean(active?.logout))}
                />
              </div>
            </div>
          </>
        )}
      </nav>

      {/* User Profile at Bottom */}
      <div className='px-6 pb-6 mt-auto flex-shrink-0'>
        <div className='flex items-center gap-3'>
          <div className='relative w-12 h-12 flex-shrink-0'>
            {profile ? (
              profile.avatarUrl ? (
                <Image
                  src={profile.avatarUrl}
                  alt={profile.name}
                  fill
                  sizes='48px'
                  unoptimized
                  className='rounded-full object-cover'
                />
              ) : (
                <div className='w-12 h-12 rounded-full bg-[#E5E7EB] text-gray-600 text-sm font-semibold flex items-center justify-center'>
                  {getInitials(profile.name)}
                </div>
              )
            ) : (
              <div
                className={[
                  'w-12 h-12 rounded-full bg-gray-200',
                  isProfileLoading ? 'animate-pulse' : '',
                ].join(' ')}
                aria-hidden='true'
              />
            )}
          </div>
          <div className='text-left min-w-0'>
            {profile ? (
              <>
                <p className='text-brand text-base font-semibold truncate'>
                  {profile.name}
                </p>
                <p className='text-brand text-base font-normal leading-7 truncate'>
                  {profile.role}
                </p>
              </>
            ) : (
              <div
                className={[
                  'space-y-2',
                  isProfileLoading ? 'animate-pulse' : '',
                ].join(' ')}
                aria-hidden='true'
              >
                <div className='h-4 w-24 rounded-full bg-gray-200' />
                <div className='h-3 w-16 rounded-full bg-gray-200' />
              </div>
            )}
          </div>
        </div>
      </div>
    </motion.aside>
  );
}

const getInitials = (value: string) => {
  const parts = value.trim().split(' ').filter(Boolean);
  if (parts.length === 0) return 'NA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
};
