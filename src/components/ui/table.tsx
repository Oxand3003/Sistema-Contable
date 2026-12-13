import { cn } from "@/core/lib/cn";
import type { ComponentProps } from "react";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="overflow-auto md:max-h-[max(24rem,calc(100dvh-14rem))] print:max-h-none print:overflow-visible">
      <table className={cn("w-full border-separate border-spacing-0 text-sm", className)} {...props} />
    </div>
  );
}
export const THead = (p: ComponentProps<"thead">) => (
  <thead {...p} className={cn("sheet-head text-[13px] font-semibold text-muted [&_th]:font-semibold [&_th]:z-10 [&_th]:sticky [&_th]:top-0 [&_th]:bg-surface-2 [&_th]:border-b [&_th]:border-border", p.className)} />
);
export const TBody = (p: ComponentProps<"tbody">) => <tbody {...p} className={cn("[&_td]:border-b [&_td]:border-border/65 [&>tr:last-child>td]:border-b-0", p.className)} />;
export const TR = (p: ComponentProps<"tr">) => <tr {...p} className={cn("even:bg-surface/35 hover:bg-primary/7 focus-within:bg-primary/7", p.className)} />;
export const TH = ({ numeric, className, ...p }: ComponentProps<"th"> & { numeric?: boolean }) => (
  <th {...p} className={cn("px-4 py-3 text-left whitespace-nowrap", numeric && "text-right", className)} />
);
export const TD = ({ numeric, className, ...p }: ComponentProps<"td"> & { numeric?: boolean }) => (
  <td {...p} className={cn("px-4 py-3 align-middle", numeric && "tabular text-right whitespace-nowrap", className)} />
);
export const TotalTR = (p: ComponentProps<"tr">) => (
  <tr {...p} className={cn("sheet-total bg-primary-soft font-semibold md:sticky md:bottom-0 print:static [&_td]:border-t [&_td]:border-primary/30 [&_td]:py-4", p.className)} />
);
