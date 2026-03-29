"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";

import { cn } from "@/lib/utils";

export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export function TooltipContent({
  className,
  sideOffset = 8,
  ...props
}: React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          "z-50 rounded-2xl border border-[var(--panel-border)] bg-[var(--panel-strong)] px-3 py-2 text-xs text-white shadow-[0_18px_42px_rgba(15,23,42,0.26)]",
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
}
