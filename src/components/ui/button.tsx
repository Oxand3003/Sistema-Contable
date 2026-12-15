import { cn } from "@/core/lib/cn";
import Link from "next/link";
import type { ComponentProps } from "react";

const variants = {
  primary: "button-primary bg-primary text-primary-foreground hover:bg-primary-hover",
  secondary: "glass text-foreground border border-[var(--control-border)] hover:bg-surface-2 hover:border-primary/30",
  ghost: "text-muted hover:text-foreground hover:bg-surface-2",
  soft: "bg-primary-soft text-primary-soft-foreground hover:brightness-95",
  danger: "bg-danger-soft text-danger hover:brightness-95",
};
const sizes = { sm: "h-9 px-3.5 text-sm gap-1.5", md: "h-10 px-4 text-sm gap-2", lg: "h-12 px-6 text-[15px] gap-2.5" };

export type ButtonProps = { variant?: keyof typeof variants; size?: keyof typeof sizes };

export function buttonClass({ variant = "primary", size = "md" }: ButtonProps = {}, className?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-[10px] font-semibold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-50 disabled:pointer-events-none text-center cursor-pointer",
    variants[variant],
    sizes[size],
    className,
  );
}

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & ButtonProps) {
  return <button className={buttonClass({ variant, size }, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonProps) {
  return <Link className={buttonClass({ variant, size }, className)} {...props} />;
}
