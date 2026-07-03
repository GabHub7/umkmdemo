"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition-all duration-150 ease-out active:scale-[0.97] disabled:pointer-events-none disabled:opacity-60 disabled:shadow-none select-none will-change-transform",
  {
    variants: {
      variant: {
        primary:
          "bg-gradient-to-b from-brand-light to-brand text-white shadow-[0_8px_20px_-10px_rgba(21,102,61,0.75)] hover:-translate-y-0.5 hover:shadow-[0_14px_26px_-10px_rgba(21,102,61,0.9)] hover:brightness-[1.04]",
        outline:
          "border border-brand text-brand bg-white hover:bg-brand-50 hover:-translate-y-0.5 hover:shadow-sm",
        soft: "bg-brand-50 text-brand hover:bg-brand-100",
        ghost: "text-soft hover:bg-paper-soft",
        white: "bg-white text-brand border border-line hover:bg-paper-soft hover:-translate-y-0.5 hover:shadow-sm",
        danger: "bg-danger text-white hover:opacity-90 hover:-translate-y-0.5 hover:shadow-[0_10px_22px_-10px_rgba(226,59,59,0.8)]",
      },
      size: {
        sm: "h-9 px-3.5 text-xs rounded-xl",
        md: "h-11 px-5 text-sm rounded-xl",
        lg: "h-[52px] px-6 text-[15px] rounded-2xl",
        block: "h-[52px] w-full text-[15px] rounded-2xl",
        icon: "h-10 w-10 rounded-full p-0",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, loading, children, disabled, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      disabled={disabled ?? loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  )
);
Button.displayName = "Button";

export { buttonVariants };
