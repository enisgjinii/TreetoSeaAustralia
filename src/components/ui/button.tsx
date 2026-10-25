"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-[13px] font-medium tracking-[-0.01em] transition-[background-color,color,border-color,box-shadow,transform] duration-300 disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.985]",
  {
    variants: {
      variant: {
        primary:
          "bg-[var(--text)] text-[var(--bg)] shadow-[0_1px_0_rgba(255,255,255,0.14)_inset] hover:bg-[var(--ocean)] hover:text-white",
        ocean:
          "bg-[var(--ocean)] text-white shadow-[0_1px_0_rgba(255,255,255,0.16)_inset] hover:brightness-110",
        outline:
          "border border-[var(--line-strong)] bg-transparent text-[var(--text)] hover:border-[var(--text)] hover:bg-[var(--surface)]",
        subtle:
          "bg-[var(--surface-raised)] text-[var(--text)] hover:bg-[var(--line)]",
        ghost: "text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text)]",
        timber:
          "bg-[var(--timber)] text-[#211710] shadow-[0_1px_0_rgba(255,255,255,0.25)_inset] hover:brightness-105",
      },
      size: {
        sm: "h-9 px-4 text-[12px]",
        md: "h-11 px-5",
        lg: "h-12 px-6 text-sm",
        icon: "size-10 p-0",
        iconSm: "size-8 p-0",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
