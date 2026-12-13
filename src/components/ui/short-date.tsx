const date = new Intl.DateTimeFormat("es-PE", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
});

export function ShortDate({ value, className }: { value: string; className?: string }) {
  return <time dateTime={value} className={`tabular whitespace-nowrap ${className ?? ""}`}>{date.format(new Date(value))}</time>;
}
