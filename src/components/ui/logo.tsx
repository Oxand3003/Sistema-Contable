import { APP_NAME } from "@/core/config/app";
import { cn } from "@/core/lib/cn";

export function Logo({ className, withText = true }: { className?: string; withText?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 align-middle", className)}>
      <span className="grid size-9 place-items-center rounded-[10px] bg-linear-to-br from-[#19a892] to-[#005046] shadow-[inset_0_1px_1px_#ffffff66,0_2px_4px_#06332e22]">
        <svg viewBox="0 0 36 36" className="size-9" aria-hidden>
          <path fill="#88f6d4" d="M8 17 20 10l8 4.5v5L16 26 8 22z"/>
          <path fill="white" d="M8 12 20 5.5l8 4.4L16 16.5v5.6L28 16v5L16 27.5 8 23z"/>
        </svg>
      </span>
      {withText && <span className="text-[22px] font-bold tracking-[-0.055em]">{APP_NAME}</span>}
    </span>
  );
}
