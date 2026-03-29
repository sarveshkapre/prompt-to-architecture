import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition duration-200 disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[var(--accent-strong)] px-4 py-2.5 text-white shadow-[0_12px_36px_rgba(17,24,39,0.16)] hover:opacity-92",
        secondary:
          "border border-[var(--panel-border)] bg-[color:var(--panel-bg)] px-4 py-2.5 text-[var(--text-strong)] hover:bg-[color:var(--panel-elevated)]",
        ghost:
          "px-3 py-2 text-[var(--text-soft)] hover:bg-[var(--panel-elevated)] hover:text-[var(--text-strong)]",
        outline:
          "border border-[var(--panel-border)] px-4 py-2.5 text-[var(--text-strong)] hover:border-[var(--accent-weak)] hover:bg-[var(--panel-elevated)]",
        destructive:
          "bg-[#dc2626] px-4 py-2.5 text-white hover:bg-[#b91c1c]",
      },
      size: {
        default: "h-11",
        sm: "h-9 px-3 text-xs",
        lg: "h-12 px-5",
        icon: "h-10 w-10 rounded-2xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
