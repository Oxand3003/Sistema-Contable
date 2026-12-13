"use client";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useId, useRef, useState } from "react";
import { currentPeriod, periodLabel, periodRange, shiftPeriod } from "@/core/lib/period";
import { cn } from "@/core/lib/cn";

const months = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0"));
const arrow = "grid size-[38px] shrink-0 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-foreground";

export function PeriodPicker({ period }: { period: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const id = useId();
  const popup = useRef<HTMLDivElement>(null);
  const [view, setView] = useState(period);
  const [today, setToday] = useState<Date>();
  const year = Number(view.slice(0, 4));
  const month = view.slice(4);
  const offset = (new Date(year, Number(month) - 1, 1).getDay() + 6) % 7;
  const days = Number(periodRange(view).to.slice(-2));

  const go = (p: string) => {
    popup.current?.hidePopover();
    if (period === p) return;
    const sp = new URLSearchParams(params);
    sp.set("p", p);
    router.push(`${pathname}?${sp}`);
  };

  return (
    <div className="period glass relative inline-flex h-10 max-w-full items-center rounded-[10px] border border-[var(--control-border)] focus-within:ring-2 focus-within:ring-ring">
      <button type="button" onClick={() => go(shiftPeriod(period, -1))} className={arrow} aria-label="Mes anterior">
        <ChevronLeft className="size-[17px]" />
      </button>
      <button type="button" popoverTarget={id} aria-haspopup="dialog" aria-label={`Elegir periodo, ${periodLabel(period)}`}
        className="flex h-full grow cursor-pointer items-center justify-center gap-2 rounded-lg px-1.5 text-center text-sm font-semibold hover:bg-primary/8"
        onClick={(event) => {
          const panel = popup.current;
          if (!panel || panel.matches(":popover-open")) return;
          setView(period);
          setToday(new Date());
          const rect = event.currentTarget.getBoundingClientRect();
          panel.style.left = `${Math.max(12, Math.min(rect.left + rect.width / 2 - 160, window.innerWidth - 332))}px`;
          panel.style.top = `${Math.max(12, Math.min(rect.bottom + 10, window.innerHeight - 402))}px`;
        }}>
        <CalendarDays className="size-4 text-primary" /> {periodLabel(period)}
      </button>
      <button type="button" onClick={() => go(shiftPeriod(period, 1))} className={arrow} aria-label="Mes siguiente">
        <ChevronRight className="size-[17px]" />
      </button>
      <div id={id} ref={popup} popover="auto" role="dialog" aria-label="Elegir periodo"
        className="fixed inset-auto m-0 max-h-[calc(100dvh-24px)] w-80 max-w-[calc(100vw-24px)] overflow-auto rounded-2xl border border-[var(--pane-edge)] bg-surface/95 p-3 text-sm text-foreground shadow-xl backdrop-blur-2xl">
        <div className="flex items-center justify-between gap-1">
          <button type="button" className={arrow} aria-label="Retroceder un mes" onClick={() => setView(shiftPeriod(view, -1))}><ChevronLeft className="size-4" /></button>
          <select aria-label="Mes" className="min-w-0 cursor-pointer rounded-lg bg-transparent py-2 font-semibold" value={month} onChange={e => setView(year + e.target.value)}>
            {months.map(m => <option key={m} value={m}>{periodLabel(year + m).split(" ")[0]}</option>)}
          </select>
          <select aria-label="Año" className="cursor-pointer rounded-lg bg-transparent py-2 font-semibold" value={year} onChange={e => setView(e.target.value + month)}>
            {Array.from({ length: 61 }, (_, i) => year - 40 + i).map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button type="button" className={arrow} aria-label="Avanzar un mes" onClick={() => setView(shiftPeriod(view, 1))}><ChevronRight className="size-4" /></button>
        </div>
        <div className="tabular mt-2 grid grid-cols-7 justify-items-center text-center">
          {["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"].map(day => <span key={day} className="pb-1 text-xs font-medium text-muted">{day}</span>)}
          {Array.from({ length: days }, (_, i) => {
            const isToday = today && view === currentPeriod(today) && today.getDate() === i + 1;
            return (
              <button key={i} type="button" style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
                aria-label={`${i + 1} de ${periodLabel(view)}`} aria-current={isToday ? "date" : undefined}
                className={cn("size-9 cursor-pointer rounded-full hover:bg-primary/15", isToday && "bg-primary/10 font-bold text-primary ring-1 ring-primary/50")}
                onClick={() => go(view)}>{i + 1}</button>
            );
          })}
        </div>
        <p className="my-2 text-center text-xs text-muted">Al elegir un día verás el mes completo.</p>
        <div className="flex justify-between border-t border-border pt-2">
          <button type="button" className="cursor-pointer rounded-lg px-3 py-2 font-semibold text-primary hover:bg-primary/10" onClick={() => go(currentPeriod())}>Mes actual</button>
          <button type="button" className="cursor-pointer rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground hover:bg-primary-hover" onClick={() => go(view)}>Ver mes</button>
        </div>
      </div>
    </div>
  );
}
