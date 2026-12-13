import { cn } from "@/core/lib/cn";
import type { ComponentProps } from "react";

export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto">
      <table className={cn("w-full border-separate border-spacing-0 text-[14.5px]", className)} {...props} />
    </div>
  );
}
export const THead = (p: ComponentProps<"thead">) => (
  <thead {...p} className={cn("text-[11.5px] font-semibold tracking-wider text-muted uppercase [&_th]:sticky [&_th]:top-0 [&_th]:bg-surface-2 [&_th]:border-b [&_th]:border-border", p.className)} />
);
export const TBody = (p: ComponentProps<"tbody">) => <tbody {...p} className={cn("[&_td]:border-b [&_td]:border-border/70 [&>tr:last-child>td]:border-b-0", p.className)} />;
export const TR = (p: ComponentProps<"tr">) => <tr {...p} className={cn("transition-colors even:bg-surface-2/35 hover:bg-primary-soft/40", p.className)} />;
export const TH = ({ numeric, className, ...p }: ComponentProps<"th"> & { numeric?: boolean }) => (
  <th {...p} className={cn("px-5 py-3.5 text-left whitespace-nowrap", numeric && "text-right", className)} />
);
export const TD = ({ numeric, className, ...p }: ComponentProps<"td"> & { numeric?: boolean }) => (
  <td {...p} className={cn("px-5 py-3.5 align-middle", numeric && "text-right whitespace-nowrap", className)} />
);
export const TotalTR = (p: ComponentProps<"tr">) => (
  <tr {...p} className={cn("bg-surface-2 font-semibold [&_td]:border-t-2 [&_td]:border-border [&_td]:py-4", p.className)} />
);
