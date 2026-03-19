"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";

type MotionSectionProps = {
  children: ReactNode;
  as?: "div" | "section" | "main";
  className?: string;
  delay?: number;
};

export default function MotionSection({
  children,
  as = "div",
  className = "",
  delay = 0,
}: MotionSectionProps) {
  const motionTags = {
    div: motion.div,
    section: motion.section,
    main: motion.main,
  };
  const MotionTag = motionTags[as];

  return (
    <MotionTag
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </MotionTag>
  );
}
