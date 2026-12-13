/* Ilustraciones SVG propias del sitio público. Usan los tokens de color, así que cambian con el tema. */

export function ReceiptArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 180" className={className} aria-hidden>
      <rect x="40" y="14" width="140" height="160" rx="10" className="fill-surface-2" />
      <rect x="30" y="6" width="140" height="160" rx="10" className="fill-surface stroke-border" strokeWidth="1.5" />
      <rect x="44" y="20" width="56" height="8" rx="4" className="fill-primary" />
      <rect x="44" y="34" width="40" height="5" rx="2.5" className="fill-border" />
      <rect x="120" y="20" width="36" height="20" rx="5" className="fill-accent-soft" />
      <text x="138" y="34" textAnchor="middle" className="fill-accent-soft-foreground" fontSize="8" fontWeight="600">F001</text>
      {[58, 72, 86].map((y, i) => (
        <g key={y}>
          <rect x="44" y={y} width={[62, 48, 56][i]} height="5" rx="2.5" className="fill-border" />
          <rect x="126" y={y} width="30" height="5" rx="2.5" className="fill-muted/40" />
        </g>
      ))}
      <line x1="44" x2="156" y1="102" y2="102" className="stroke-border" strokeDasharray="3 3" />
      <text x="44" y="118" className="fill-muted" fontSize="8">IGV 18%</text>
      <text x="156" y="118" textAnchor="end" className="fill-foreground" fontSize="8" fontWeight="600">180.00</text>
      <text x="44" y="138" className="fill-muted" fontSize="9">Total</text>
      <text x="156" y="138" textAnchor="end" className="fill-foreground" fontSize="11" fontWeight="700">S/ 1,180.00</text>
      <circle cx="172" cy="150" r="17" className="fill-success" />
      <path d="M164 150l5.5 5.5L180 145" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function LedgerArt({ className }: { className?: string }) {
  const rows = [
    { c: "1212", d: 1180, h: 0 },
    { c: "40111", d: 0, h: 180 },
    { c: "7011", d: 0, h: 1000 },
  ];
  return (
    <svg viewBox="0 0 220 180" className={className} aria-hidden>
      <rect x="16" y="14" width="188" height="152" rx="10" className="fill-surface stroke-border" strokeWidth="1.5" />
      <rect x="16" y="14" width="188" height="30" rx="10" className="fill-primary-soft" />
      <rect x="16" y="34" width="188" height="10" className="fill-primary-soft" />
      <text x="30" y="33" className="fill-primary-soft-foreground" fontSize="9" fontWeight="600">Asiento 202612-0001</text>
      <text x="140" y="62" textAnchor="end" className="fill-num-debit" fontSize="8" fontWeight="700">DEBE</text>
      <text x="190" y="62" textAnchor="end" className="fill-num-credit" fontSize="8" fontWeight="700">HABER</text>
      <line x1="110" x2="110" y1="52" y2="150" className="stroke-border" />
      <line x1="150" x2="150" y1="52" y2="150" className="stroke-border" />
      {rows.map((r, i) => (
        <g key={r.c}>
          <text x="30" y={86 + i * 22} className="fill-foreground" fontSize="9" fontWeight="600">{r.c}</text>
          <rect x="62" y={80 + i * 22} width="40" height="5" rx="2.5" className="fill-border" />
          {r.d > 0 && <text x="140" y={86 + i * 22} textAnchor="end" className="fill-num-debit" fontSize="9">{r.d.toFixed(2)}</text>}
          {r.h > 0 && <text x="190" y={86 + i * 22} textAnchor="end" className="fill-num-credit" fontSize="9">{r.h.toFixed(2)}</text>}
        </g>
      ))}
      <line x1="30" x2="190" y1="142" y2="142" className="stroke-foreground/30" />
      <text x="140" y="157" textAnchor="end" className="fill-foreground" fontSize="9" fontWeight="700">1,180.00</text>
      <text x="190" y="157" textAnchor="end" className="fill-foreground" fontSize="9" fontWeight="700">1,180.00</text>
    </svg>
  );
}

export function ReportArt({ className }: { className?: string }) {
  const bars = [38, 56, 46, 70, 84];
  return (
    <svg viewBox="0 0 220 180" className={className} aria-hidden>
      <rect x="14" y="12" width="150" height="150" rx="10" className="fill-surface stroke-border" strokeWidth="1.5" />
      <rect x="28" y="26" width="64" height="7" rx="3.5" className="fill-foreground/70" />
      <rect x="28" y="39" width="44" height="5" rx="2.5" className="fill-border" />
      {bars.map((h, i) => (
        <rect key={i} x={32 + i * 24} y={142 - h} width="15" height={h} rx="3" className={i === bars.length - 1 ? "fill-chart-2" : "fill-chart-1"} />
      ))}
      <line x1="26" x2="152" y1="143" y2="143" className="stroke-border" />
      <g transform="translate(128 94)">
        <rect width="76" height="70" rx="9" className="fill-success" />
        <rect x="10" y="12" width="56" height="46" rx="3" fill="white" opacity="0.95" />
        {[0, 1, 2].map((r) => [0, 1].map((c) => (
          <rect key={`${r}${c}`} x={14 + c * 26} y={16 + r * 14} width="22" height="10" rx="1.5" className="fill-success/25" />
        )))}
        <text x="38" y="-6" textAnchor="middle" className="fill-success" fontSize="9" fontWeight="700">.xlsx</text>
      </g>
    </svg>
  );
}

/** Trama de puntos decorativa para fondos. */
export function GridDots({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      {Array.from({ length: 36 }, (_, i) => (
        <circle key={i} cx={10 + (i % 6) * 20} cy={10 + Math.floor(i / 6) * 20} r="2" fill="currentColor" />
      ))}
    </svg>
  );
}
