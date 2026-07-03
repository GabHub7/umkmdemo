"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  icon?: React.ReactNode;
  trailing?: React.ReactNode;
  invalid?: boolean;
}

export const Field = React.forwardRef<HTMLInputElement, FieldProps>(
  ({ className, icon, trailing, invalid, ...props }, ref) => (
    <div
      className={cn(
        "flex items-center gap-2.5 rounded-2xl border bg-white px-4 h-[54px] transition-colors focus-within:border-brand",
        invalid ? "border-danger" : "border-line",
        className
      )}
    >
      {icon && <span className="text-muted shrink-0">{icon}</span>}
      <input
        ref={ref}
        className="flex-1 bg-transparent text-[15px] text-ink placeholder:text-muted outline-none min-w-0"
        {...props}
      />
      {trailing}
    </div>
  )
);
Field.displayName = "Field";

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return <label className="block text-[15px] font-semibold text-ink mb-2">{children}</label>;
}
