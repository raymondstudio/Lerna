"use client";

import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  leading?: React.ReactNode;
  trailing?: React.ReactNode;
  error?: boolean;
  allowPasswordToggle?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      type = "text",
      leading,
      trailing,
      error,
      allowPasswordToggle,
      ...props
    },
    ref
  ) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const resolvedType =
      allowPasswordToggle && type === "password"
        ? showPassword
          ? "text"
          : "password"
        : type;

    if (leading || trailing || allowPasswordToggle) {
      return (
        <div
          className={cn(
            "flex h-10 w-full items-center rounded-xl border bg-white text-sm transition-all shadow-[0_1px_2px_rgba(20,20,19,0.03)] focus-within:ring-2 focus-within:ring-[#0d5c4d]/20 focus-within:border-[#0d5c4d]",
            error
              ? "border-rose-400 focus-within:border-rose-500 focus-within:ring-rose-500/20"
              : "border-[#e2dfd7] hover:border-[#cfcbc0]",
            props.disabled && "bg-[#f7f6f2] opacity-60 cursor-not-allowed",
            className
          )}
        >
          {leading && (
            <div className="flex h-full items-center border-r border-[#e5e2da] bg-[#f7f6f2] px-3 text-xs font-medium text-[#5c5b57] rounded-l-xl select-none">
              {leading}
            </div>
          )}
          <input
            ref={ref}
            type={resolvedType}
            className="h-full w-full flex-1 bg-transparent px-3.5 py-2 text-sm text-[#141413] placeholder:text-[#9c9a92] focus:outline-none disabled:cursor-not-allowed"
            {...props}
          />
          {allowPasswordToggle && type === "password" ? (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="px-3 text-xs font-medium text-[#5c5b57] hover:text-[#141413] flex items-center gap-1 cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showPassword ? "Hide" : "Show"}</span>
            </button>
          ) : trailing ? (
            <div className="flex h-full items-center px-3 text-xs font-medium text-[#5c5b57]">
              {trailing}
            </div>
          ) : null}
        </div>
      );
    }

    return (
      <input
        ref={ref}
        type={resolvedType}
        className={cn(
          "flex h-10 w-full rounded-xl border bg-white px-3.5 py-2 text-sm text-[#141413] placeholder:text-[#9c9a92] transition-all shadow-[0_1px_2px_rgba(20,20,19,0.03)] focus:outline-none focus:ring-2 focus:ring-[#0d5c4d]/20 focus:border-[#0d5c4d] disabled:cursor-not-allowed disabled:bg-[#f7f6f2] disabled:opacity-60",
          error
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
            : "border-[#e2dfd7] hover:border-[#cfcbc0]",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
