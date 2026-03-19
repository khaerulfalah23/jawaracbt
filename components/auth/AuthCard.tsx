"use client";

import React from "react";
import { Building2 } from "lucide-react";
import { motion } from "motion/react";

type AuthCardProps = Readonly<{
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}>;

export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <motion.div
      className="w-full max-w-md md:max-w-lg mx-auto bg-[#F7F7F7] rounded-[20px] pt-6 px-4 sm:px-6 pb-6"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="mb-8 sm:mb-[50px]">
        <div className="flex items-center justify-center gap-4 ml-0 sm:ml-6">
          <div className="w-16 h-16 relative flex items-center justify-center">
            <div className="w-16 h-16 absolute bg-[#EF3F09] rounded-full" />
            <Building2 className="w-8 h-8 text-white relative z-10" />
          </div>
          <h1 className="text-gray-900 text-2xl font-extrabold">JawaraCBT</h1>
        </div>
      </div>

      <motion.div
        className="bg-white rounded-[20px] px-5 sm:px-8 pt-7 sm:pt-8 pb-7 sm:pb-8"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut", delay: 0.05 }}
      >
        <div className="text-left mb-8">
          <h2 className="text-gray-900 text-2xl sm:text-3xl font-extrabold mb-2">
            {title}
          </h2>
          {description ? (
            <p className="text-gray-900 text-sm sm:text-base font-normal">
              {description}
            </p>
          ) : null}
        </div>

        {children}
      </motion.div>
    </motion.div>
  );
}
