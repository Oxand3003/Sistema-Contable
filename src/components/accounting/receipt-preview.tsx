"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ImagePlus, Receipt, X } from "lucide-react";
import { ShortDate } from "@/components/ui/short-date";
import styles from "./accounting-tables.module.css";

type ReceiptProps = {
  number: string;
  type: string;
  date: string;
  party: string;
  identity: string;
  amounts: [string, string][];
  total: string;
};

export function ReceiptPreview({ number, type, date, party, identity, amounts, total }: ReceiptProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-label={`Ver comprobante ${number}`} title="Ver comprobante"
        className="flex min-w-0 cursor-pointer items-center gap-3 rounded-lg text-left hover:text-primary"
        onClick={() => dialog.current?.showModal()}>
        <span className={styles.paper}><Receipt className="size-[18px]" /></span>
        <span className="min-w-0">
          <span className="tabular block font-semibold">{number}</span>
          <span className="mt-0.5 block text-[13px] text-muted"><span className={styles.tax}>{type} · </span><ShortDate value={date} /></span>
        </span>
      </button>
      <dialog ref={dialog} aria-labelledby={title}
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
        className="m-auto max-h-[92dvh] w-[28rem] max-w-[calc(100vw-2rem)] overflow-y-auto rounded-3xl border border-[var(--pane-edge)] bg-surface/95 text-left whitespace-normal text-foreground shadow-2xl backdrop-blur-xl backdrop:bg-slate-950/45 backdrop:backdrop-blur-sm">
        <div className="p-4 sm:p-6">
          <header className="mb-4 flex items-center justify-between gap-2">
            <h2 id={title} className="text-base font-semibold">{type} {number}</h2>
            <button type="button" className="grid size-9 cursor-pointer place-items-center rounded-full bg-foreground/5 hover:bg-foreground/10"
              aria-label="Cerrar comprobante" onClick={() => dialog.current?.close()}><X className="size-4" /></button>
          </header>
          {photo ? (
            <img className="mx-auto max-h-[58dvh] rounded-lg object-contain" src={photo} alt={`Foto local de ${number}`}
              onError={() => { setPhoto(""); setError(true); }} />
          ) : (
            <div className="rounded-2xl bg-primary/8 p-4 sm:p-6">
              <div className="tabular rounded-md bg-stone-50 px-4 py-6 text-sm text-slate-800 shadow-lg sm:px-6">
                <Receipt className="mx-auto mb-3 size-7 text-[var(--ink)]" />
                <p className="text-center text-base font-semibold wrap-anywhere">{party}</p>
                {identity && <p className="mt-0.5 text-center text-slate-600">{identity}</p>}
                <div className="my-4 flex flex-wrap justify-between gap-1 border-y border-dashed border-slate-300 py-3 text-xs">
                  <strong>{number}</strong><ShortDate value={date} />
                </div>
                <dl className="space-y-2">
                  {amounts.map(([label, value]) => (
                    <div key={label} className="flex flex-wrap justify-between gap-1"><dt>{label}</dt><dd>{value}</dd></div>
                  ))}
                  <div className="flex flex-wrap justify-between gap-1 border-t border-dashed border-slate-300 pt-3 text-base font-semibold">
                    <dt>Total</dt><dd>{total}</dd>
                  </div>
                </dl>
                <p className="mt-5 text-center text-xs text-slate-600">Vista generada · Sin foto adjunta</p>
              </div>
            </div>
          )}
          {error && <p role="alert" className="mt-3 text-danger">No se pudo abrir la imagen. Prueba con JPG, PNG o WebP.</p>}
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-primary px-4 py-2.5 font-semibold text-primary-foreground focus-within:ring-2 focus-within:ring-ring">
              <ImagePlus className="size-4" /> {photo ? "Cambiar foto" : "Abrir foto local"}
              <input type="file" className="sr-only" accept="image/jpeg,image/png,image/webp" onChange={e => {
                const file = e.target.files?.[0];
                if (!file) return;
                e.target.value = "";
                if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setError(true); return; }
                setError(false);
                setPhoto(URL.createObjectURL(file));
              }} />
            </label>
            {photo && <button type="button" className="cursor-pointer px-3 font-semibold text-primary" onClick={() => { setPhoto(""); setError(false); }}>Ver datos</button>}
          </div>
          <p className="mt-3 text-center text-xs leading-relaxed text-muted">La foto solo se muestra en esta pantalla. No se sube ni se guarda.</p>
        </div>
      </dialog>
    </>
  );
}
