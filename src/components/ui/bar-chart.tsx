"use client";
import { useState } from "react";
import { formatMoney } from "@/core/lib/money";

type Series = { key: string; label: string; color: string };
type Datum = { label: string; values: Record<string, number> };

/**
 * Barras agrupadas (una sola escala). Leyenda arriba, tooltip al pasar el cursor,
 * marcas finas con extremo redondeado y 2px de separación entre barras.
 */
export function BarChart({ data, series, height = 220 }: { data: Datum[]; series: Series[]; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.flatMap((d) => series.map((s) => d.values[s.key] ?? 0)));
  const ticks = [0, 0.5, 1].map((t) => t * max);

  return (
    <div>
      <div className="mb-5 flex gap-5 text-sm text-muted">
        {series.map((s) => (
          <span key={s.key} className="inline-flex items-center gap-1.5">
            <span className="size-3 rounded-[3px]" style={{ background: s.color }} /> {s.label}
          </span>
        ))}
      </div>
      <div className="relative flex gap-3" style={{ height }}>
        <div className="tabular flex w-16 shrink-0 flex-col-reverse justify-between pb-7 text-right text-xs text-muted">
          {ticks.map((t) => <span key={t}>{formatMoney(t, { symbol: false }).replace(/\.\d+$/, "")}</span>)}
        </div>
        <div className="relative flex flex-1 items-stretch gap-2">
          <div className="pointer-events-none absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between">
            {ticks.map((t) => <div key={t} className="border-t border-dashed border-border" />)}
          </div>
          {data.map((d, i) => (
            <div
              key={d.label}
              className="relative flex flex-1 flex-col"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <div className={`flex items-end justify-center gap-[2px] rounded-md transition ${hover === i ? "bg-surface-2/70" : ""}`} style={{ height: height - 28 }}>
                {series.map((s) => (
                  <div
                    key={s.key}
                    className="animate-grow w-full max-w-6 rounded-t-[4px]"
                    style={{ height: Math.max(d.values[s.key] ? 2 : 0, ((d.values[s.key] ?? 0) / max) * (height - 28)), background: s.color }}
                  />
                ))}
              </div>
              <span className="h-7 pt-2 text-center text-xs text-muted">{d.label}</span>
              {hover === i && (
                <div className="absolute bottom-full left-1/2 z-10 mb-1 -translate-x-1/2 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-sm whitespace-nowrap shadow-lg">
                  <p className="mb-1 font-medium">{d.label}</p>
                  {series.map((s) => (
                    <p key={s.key} className="tabular flex items-center gap-1.5 text-muted">
                      <span className="size-2 rounded-sm" style={{ background: s.color }} />
                      {s.label}: <span className="text-foreground">{formatMoney(d.values[s.key] ?? 0)}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
