export const moneyFormat = /^\d{1,13}(\.\d{1,2})?$/;
export const rateFormat = /^\d{1,7}(\.\d{1,3})?$/;
export const seriesFormat = /^[a-zA-Z0-9]{1,4}$/;
export const numberFormat = /^\d{1,8}$/;

export function identityFormat(type: string) {
  switch (type) {
    case "6": return { pattern: /^\d{11}$/, length: 11, hint: "RUC de 11 dígitos.", numeric: true };
    case "1": return { pattern: /^\d{8}$/, length: 8, hint: "DNI de 8 dígitos.", numeric: true };
    case "0": return { pattern: /^$/, length: 0, hint: "Sin documento.", numeric: false };
    default: return { pattern: /^[a-zA-Z0-9]{1,15}$/, length: 15, hint: "Hasta 15 letras o números.", numeric: false };
  }
}
