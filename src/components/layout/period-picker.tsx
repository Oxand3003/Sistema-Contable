"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { periodLabel, shiftPeriod } from "@/core/lib/period";

export function PeriodPicker({ period }: { period: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const go = (p: string) => {
    const sp = new URLSearchParams(params);
    sp.set("p", p);
    router.push(`${pathname}?${sp}`);
  };
  return (
    <div className="inline-flex h-11 items-center rounded-xl border border-border bg-surface shadow-sm">
      <button onClick={() => go(shiftPeriod(period, -1))} className="grid size-11 cursor-pointer place-items-center rounded-l-xl text-muted hover:bg-surface-2 hover:text-foreground" aria-label="Mes anterior">
        <ChevronLeft className="size-4" />
      </button>
      <input
        type="month"
        value={`${period.slice(0, 4)}-${period.slice(4)}`}
        onChange={(e) => e.target.value && go(e.target.value.replace("-", ""))}
        className="h-9 w-0 opacity-0 absolute"
        aria-label="Elegir periodo"
        id="period-input"
      />
      <label htmlFor="period-input" className="min-w-36 cursor-pointer px-1 text-center text-[15px] font-medium" onClick={() => (document.getElementById("period-input") as HTMLInputElement | null)?.showPicker?.()}>
        {periodLabel(period)}
      </label>
      <button onClick={() => go(shiftPeriod(period, 1))} className="grid size-11 cursor-pointer place-items-center rounded-r-xl text-muted hover:bg-surface-2 hover:text-foreground" aria-label="Mes siguiente">
        <ChevronRight className="size-4" />
      </button>
    </div>
  );
}
