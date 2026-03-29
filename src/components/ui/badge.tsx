import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.12em]",
  {
    variants: {
      variant: {
        default: "bg-[var(--panel-elevated)] text-[var(--text-soft)]",
        accent: "bg-[var(--accent-faint)] text-[var(--accent-strong)]",
        warning: "bg-[rgba(245,158,11,0.16)] text-[#b45309]",
        danger: "bg-[rgba(220,38,38,0.14)] text-[#b91c1c]",
        success: "bg-[rgba(16,185,129,0.16)] text-[#047857]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant, className }))} {...props} />;
}
