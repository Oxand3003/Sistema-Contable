import { cn } from "@/core/lib/cn";
import type { ComponentProps, ReactNode } from "react";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("panel-card min-w-0 rounded-2xl border border-border bg-surface shadow-card", className)} {...props} />;
}

export function CardHeader({ title, description, action, icon }: { title: ReactNode; description?: ReactNode; action?: ReactNode; icon?: ReactNode }) {
  return (
    <div className="panel-heading flex flex-wrap items-center gap-3 border-b border-border px-4 py-4 sm:px-5">
      {icon && <span className="grid size-10 place-items-center rounded-xl border border-primary/15 bg-primary/8 text-primary shadow-[inset_0_1px_var(--shine)] [&_svg]:size-5">{icon}</span>}
      <div className="mr-auto min-w-0 flex-1 basis-44">
        <h3 className="text-base font-semibold tracking-[-0.02em]">{title}</h3>
        {description && <p className="mt-0.5 text-[13px] text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("p-4 sm:p-5", className)} {...props} />;
}

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: "neutral" | "primary" | "accent" | "success" | "danger" | "info" }) {
  const tones = {
    neutral: "bg-surface-2 text-muted",
    primary: "bg-primary-soft text-primary-soft-foreground",
    accent: "bg-accent-soft text-accent-soft-foreground",
    success: "bg-success-soft text-success",
    danger: "bg-danger-soft text-danger",
    info: "bg-info-soft text-info-soft-foreground",
  };
  return <span className={cn("inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold", tones[tone], className)} {...props} />;
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-5 gap-y-4">
      <div className="min-w-0 flex-1 basis-80">
        <h1 className="text-[1.55rem] leading-tight font-semibold tracking-[-0.04em] wrap-anywhere sm:text-[1.8rem]">{title}</h1>
        {description && <div className="mt-1.5 text-sm text-muted">{description}</div>}
      </div>
      {actions && <div className="page-actions flex max-w-full flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({ icon, title, description, action }: { icon?: ReactNode; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      {icon && <div className="mb-4 grid size-14 place-items-center rounded-2xl bg-primary-soft text-primary-soft-foreground">{icon}</div>}
      <p className="text-lg font-medium">{title}</p>
      {description && <p className="mt-1.5 max-w-md text-[15px] text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Stat({ label, value, hint, icon, tone = "primary" }: { label: string; value: ReactNode; hint?: ReactNode; icon?: ReactNode; tone?: "primary" | "accent" | "info" | "success" }) {
  const tones = {
    primary: "bg-primary-soft text-primary-soft-foreground",
    accent: "bg-accent-soft text-accent-soft-foreground",
    info: "bg-info-soft text-info-soft-foreground",
    success: "bg-success-soft text-success",
  };
  return (
    <div className="min-w-0 px-4 py-4 sm:px-5 sm:py-5">
      <div className="flex items-center gap-2.5">
        {icon && <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg [&>svg]:size-4", tones[tone])}>{icon}</span>}
        <p className="text-sm leading-snug font-medium">{label}</p>
      </div>
      <p className="tabular mt-2 text-[clamp(1.25rem,1.9vw,1.8rem)] leading-tight font-semibold tracking-[-0.04em] wrap-anywhere">{value}</p>
      {hint && <p className="mt-1 text-[13px] text-muted">{hint}</p>}
    </div>
  );
}
