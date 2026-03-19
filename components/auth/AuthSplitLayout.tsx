"use client";

import React from "react";
import { motion } from "motion/react";

type AuthSplitLayoutProps = Readonly<{
  bannerImageUrl: string;
  children: React.ReactNode;
}>;

export function AuthSplitLayout({ bannerImageUrl, children }: AuthSplitLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <motion.div
        className="hidden md:block md:min-h-screen"
        style={{ width: "calc(50% - 80px)" }}
        initial={{ opacity: 0, x: -16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      >
        <div
          className="w-full h-full bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url('${bannerImageUrl}')` }}
        />
      </motion.div>
      <motion.div
        className="flex-1 flex flex-col justify-center px-4 py-10 sm:px-8 md:py-0 lg:px-12"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </div>
  );
}
