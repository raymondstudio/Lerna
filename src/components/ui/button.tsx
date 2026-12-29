import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d5c4d]/30 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:pointer-events-none disabled:opacity-50 cursor-pointer select-none active:translate-y-[1px]",
  {
    variants: {
      variant: {
        default: "bg-[#1c1c1a] text-white btn-tactile-dark",
        primary: "bg-[#1c1c1a] text-white btn-tactile-dark",
        brand: "bg-[#0d6956] text-white btn-tactile-brand",
        secondary: "bg-white text-[#141413] btn-tactile-white",
        outline: "bg-white text-[#141413] btn-tactile-white",
        stone:
          "bg-gradient-to-b from-[#efece4] to-[#e1dcd0] text-[#141413] border border-[#d6d1c4] shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.8),inset_0_-2px_4px_rgba(20,20,19,0.08),0_4px_10px_-3px_rgba(20,20,19,0.1)] hover:brightness-[0.98]",
        subtle: "bg-[#f4f2ec] text-[#141413] hover:bg-[#eae6dc] border border-transparent",
        ghost: "bg-transparent text-[#5c5b57] hover:text-[#141413] hover:bg-[#f4f2ec]",
        destructive:
          "bg-gradient-to-b from-rose-500 to-rose-600 text-white border border-rose-700 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.34),inset_0_-2.5px_4px_rgba(136,19,55,0.45),0_6px_14px_-3px_rgba(225,29,72,0.38)] hover:brightness-105",
        danger:
          "bg-gradient-to-b from-rose-500 to-rose-600 text-white border border-rose-700 shadow-[inset_0_1.5px_1px_rgba(255,255,255,0.34),inset_0_-2.5px_4px_rgba(136,19,55,0.45),0_6px_14px_-3px_rgba(225,29,72,0.38)] hover:brightness-105",
        link: "text-[#0d5c4d] underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        default: "h-10 px-4 text-sm",
        xs: "h-7 px-2.5 text-xs rounded-md",
        sm: "h-8 px-3 text-[13px]",
        md: "h-9 px-4 text-sm",
        lg: "h-11 px-5 text-sm font-medium",
        xl: "h-12 px-6 text-[15px] font-medium rounded-xl",
        icon: "h-9 w-9 p-0",
        "icon-sm": "h-8 w-8 p-0",
      },
      pill: {
        true: "rounded-full",
        false: "",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
      pill: false,
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant,
      size,
      pill,
      asChild = false,
      loading = false,
      leftIcon,
      rightIcon,
      children,
      disabled,
      type = "button",
      ...props
    },
    ref
  ) => {
    if (asChild) {
      return (
        <Slot
          ref={ref}
          className={cn(buttonVariants({ variant, size, pill, className }))}
          {...props}
        >
          {children}
        </Slot>
      );
    }

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled || loading}
        className={cn(buttonVariants({ variant, size, pill, className }))}
        {...props}
      >
        {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : leftIcon}
        {children}
        {!loading && rightIcon}
      </button>
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
