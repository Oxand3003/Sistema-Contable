"use client";
import { useFormStatus } from "react-dom";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "./button";
import type { ReactNode } from "react";

export function SubmitButton({ children, pendingText, className, ...rest }: ButtonProps & { children: ReactNode; pendingText?: string; className?: string; name?: string; value?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className={className} {...rest}>
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending ? (pendingText ?? "Guardando…") : children}
    </Button>
  );
}
