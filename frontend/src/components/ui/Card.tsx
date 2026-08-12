"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
  glow?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  glass = true,
  glow = false,
  ...props
}) => {
  return (
    <div
      className={cn(
        "rounded-2xl border transition-all duration-200",
        glass
          ? "bg-[#0b0c16]/80 backdrop-blur-xl border-slate-800/80 hover:border-slate-700/80"
          : "bg-slate-900/90 border-slate-800",
        glow && "relative before:absolute before:-inset-px before:rounded-2xl before:bg-gradient-to-r before:from-purple-500/20 before:to-cyan-500/20 before:-z-10",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
