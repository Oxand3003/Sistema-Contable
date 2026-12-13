import { APP_NAME } from "@/core/config/app";
import { cn } from "@/core/lib/cn";

export function Logo({ className, withText = true }: { className?: string; withText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight", className)}>
      <span className="relative grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 9h12M6 15h12" />
          <path d="M12 5v14" opacity=".45" />
        </svg>
      </span>
      {withText && <span className="text-lg">{APP_NAME}</span>}
    </span>
  );
}
