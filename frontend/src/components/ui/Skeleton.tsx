"use client";

import React from "react";
import { cn } from "@/lib/utils";

export const Skeleton: React.FC<React.HTMLAttributes<HTMLDivElement>> = ({
  className,
  ...props
}) => {
  return (
    <div
      className={cn(
        "animate-pulse rounded-lg bg-slate-800/60 border border-slate-700/30",
        className
      )}
      {...props}
    />
  );
};
