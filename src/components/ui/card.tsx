import { cn } from "@/core/lib/cn";
import type { ComponentProps, ReactNode } from "react";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("rounded-2xl border border-border bg-surface shadow-card", className)} {...props} />;
}

export function CardHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border px-6 py-5">
      <div>
        <h3 className="text-base font-semibold">{title}</h3>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function CardBody({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("p-6", className)} {...props} />;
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
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap", tones[tone], className)} {...props} />;
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div className="min-w-0 flex-1 basis-80">
        <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">{title}</h1>
        {description && <div className="mt-2 text-[15px] text-muted">{description}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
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
    <Card className="relative overflow-hidden p-6">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[15px] text-muted">{label}</p>
        {icon && <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl", tones[tone])}>{icon}</span>}
      </div>
      <p className="tabular mt-3 text-[1.65rem] leading-tight font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
    </Card>
  );
}
