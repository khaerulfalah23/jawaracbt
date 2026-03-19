"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";

type BannerHeaderProps = {
  imageSrc?: string;
  variant?: "overview" | "default";
  alt?: string;
  className?: string;
  heightClassName?: string;
  priority?: boolean;
};

export default function BannerHeader({
  imageSrc,
  variant,
  alt = "Banner",
  className = "",
  heightClassName = "h-[180px]",
  priority,
}: BannerHeaderProps) {
  const pathname = usePathname();
  const isOverview =
    pathname === "/dashboard/overview" ||
    pathname?.startsWith("/dashboard/overview/");
  const resolvedVariant = variant ?? (isOverview ? "overview" : "default");
  const resolvedImageSrc =
    imageSrc ??
    (resolvedVariant === "overview"
      ? "/background-primary.webp"
      : "/background-secondary.webp");
  const shouldPrioritize = priority ?? resolvedVariant === "overview";

  return (
    <div
      className={`w-full ${heightClassName} relative overflow-hidden ${className}`}
    >
      <Image
        src={resolvedImageSrc}
        alt={alt}
        fill
        priority={shouldPrioritize}
        sizes="100vw"
        className="object-cover"
      />
    </div>
  );
}
