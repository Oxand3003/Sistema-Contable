"use client";

import { useState, type ComponentProps } from "react";
import { Input } from "@/components/ui/form";
import { moneyFormat, rateFormat } from "@/modules/accounting/formats";

type InputProps = ComponentProps<typeof Input>;

export function CodeInput({ numeric, ...props }: InputProps & { numeric: boolean }) {
  return (
    <Input {...props} inputMode={numeric ? "numeric" : "text"} onInput={e => {
      const field = e.currentTarget;
      field.value = field.value.replace(numeric ? /\D/g : /[^a-zA-Z0-9]/g, "");
    }} />
  );
}

export function DecimalInput({ onValue, rate = false, ...props }: Omit<InputProps, "onChange"> & {
  onValue: (value: string) => void;
  rate?: boolean;
}) {
  const [warning, setWarning] = useState("");
  const format = rate ? rateFormat : moneyFormat;
  const hint = rate ? "Usa hasta 7 enteros y 3 decimales." : "Usa hasta 13 enteros y 2 decimales.";
  return (
    <>
      <Input {...props} inputMode="decimal" pattern={format.source} title={hint}
        onChange={event => {
          const value = event.target.value.replace(",", ".").replace(/^\./, "0.");
          // No recortar ni redondear al pegar un importe con formato incorrecto.
          if (value && !format.test(value.endsWith(".") ? value + "0" : value)) {
            setWarning(hint);
            return;
          }
          event.target.setCustomValidity(rate && value && Number(value) === 0 ? "El tipo de cambio debe ser mayor que cero." : "");
          setWarning("");
          onValue(value);
        }}
        onBlur={() => {
          setWarning("");
          if (typeof props.value === "string" && props.value.endsWith(".")) onValue(props.value.slice(0, -1));
        }}
      />
      {warning && <p role="status" className="mt-1 text-xs text-danger">{warning}</p>}
    </>
  );
}
