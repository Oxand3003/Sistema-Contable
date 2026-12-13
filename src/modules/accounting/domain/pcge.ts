/**
 * Plan Contable General Empresarial (PCGE). La naturaleza de cada cuenta se
 * deriva de su elemento (primer dígito), así nunca queda desalineada.
 */
export type Element = "asset" | "liability" | "equity" | "expense" | "income" | "intermediate" | "analytic";

export function elementOf(code: string): Element {
  switch (code[0]) {
    case "1":
    case "2":
    case "3":
      return "asset";
    case "4":
      return "liability";
    case "5":
      return "equity";
    case "6":
      return "expense";
    case "7":
      return "income";
    case "8":
      return "intermediate";
    default:
      return "analytic";
  }
}

/** Naturaleza deudora (activo, gasto) o acreedora (pasivo, patrimonio, ingreso). */
export function isDebitNature(code: string): boolean {
  const e = elementOf(code);
  return e === "asset" || e === "expense" || e === "analytic";
}

export const ELEMENT_LABEL: Record<Element, string> = {
  asset: "Activo",
  liability: "Pasivo",
  equity: "Patrimonio",
  expense: "Gasto",
  income: "Ingreso",
  intermediate: "Saldos intermediarios",
  analytic: "Analítica",
};

/** Plan contable inicial que se copia a cada empresa nueva; luego es editable (RF06). */
export const DEFAULT_CHART: Array<[code: string, name: string, postable: boolean]> = [
  ["10", "Efectivo y equivalentes de efectivo", false],
  ["101", "Caja", true],
  ["1041", "Cuentas corrientes operativas", true],
  ["12", "Cuentas por cobrar comerciales – terceros", false],
  ["1212", "Facturas, boletas y otros comprobantes por cobrar – emitidas en cartera", true],
  ["14", "Cuentas por cobrar al personal, accionistas y directores", false],
  ["1411", "Préstamos al personal", true],
  ["16", "Cuentas por cobrar diversas – terceros", false],
  ["1629", "Otras cuentas por cobrar diversas", true],
  ["18", "Servicios y otros contratados por anticipado", false],
  ["1821", "Seguros pagados por anticipado", true],
  ["20", "Mercaderías", false],
  ["2011", "Mercaderías manufacturadas", true],
  ["33", "Propiedades, planta y equipo", false],
  ["3341", "Equipo de transporte", true],
  ["3361", "Equipo para procesamiento de información", true],
  ["3351", "Muebles", true],
  ["39", "Depreciación, amortización y agotamiento acumulados", false],
  ["3913", "Depreciación acumulada – propiedades, planta y equipo", true],
  ["40", "Tributos, contraprestaciones y aportes al sistema de pensiones y de salud por pagar", false],
  ["40111", "IGV – Cuenta propia", true],
  ["4017", "Impuesto a la renta", true],
  ["4031", "EsSalud", true],
  ["4032", "ONP", true],
  ["407", "Administradoras de fondos de pensiones", true],
  ["41", "Remuneraciones y participaciones por pagar", false],
  ["4111", "Sueldos y salarios por pagar", true],
  ["4151", "Compensación por tiempo de servicios", true],
  ["42", "Cuentas por pagar comerciales – terceros", false],
  ["4212", "Facturas, boletas y otros comprobantes por pagar – emitidas", true],
  ["45", "Obligaciones financieras", false],
  ["4511", "Préstamos de instituciones financieras", true],
  ["46", "Cuentas por pagar diversas – terceros", false],
  ["4699", "Otras cuentas por pagar diversas", true],
  ["50", "Capital", false],
  ["501", "Capital social", true],
  ["59", "Resultados acumulados", false],
  ["5911", "Utilidades acumuladas", true],
  ["5921", "Pérdidas acumuladas", true],
  ["60", "Compras", false],
  ["6011", "Mercaderías", true],
  ["6031", "Suministros", true],
  ["61", "Variación de existencias", false],
  ["6111", "Variación de mercaderías", true],
  ["62", "Gastos de personal, directores y gerentes", false],
  ["6211", "Sueldos y salarios", true],
  ["6271", "Régimen de prestaciones de salud (EsSalud)", true],
  ["63", "Gastos de servicios prestados por terceros", false],
  ["6311", "Transporte, correos y gastos de viaje", true],
  ["6321", "Asesoría y consultoría", true],
  ["6351", "Alquileres", true],
  ["6361", "Energía eléctrica", true],
  ["6364", "Teléfono e internet", true],
  ["6391", "Otros servicios prestados por terceros", true],
  ["64", "Gastos por tributos", false],
  ["6411", "Impuesto general a las ventas y selectivo al consumo", true],
  ["65", "Otros gastos de gestión", false],
  ["6561", "Suministros", true],
  ["6591", "Otros gastos de gestión", true],
  ["67", "Gastos financieros", false],
  ["6731", "Intereses por préstamos", true],
  ["6791", "Gastos en operaciones de factoraje y comisiones bancarias", true],
  ["68", "Valuación y deterioro de activos y provisiones", false],
  ["6814", "Depreciación de propiedades, planta y equipo", true],
  ["69", "Costo de ventas", false],
  ["6911", "Costo de ventas – mercaderías", true],
  ["70", "Ventas", false],
  ["7011", "Ventas de mercaderías – mercado local", true],
  ["7041", "Prestación de servicios – terceros", true],
  ["75", "Otros ingresos de gestión", false],
  ["7599", "Otros ingresos de gestión", true],
  ["77", "Ingresos financieros", false],
  ["7721", "Intereses", true],
  ["89", "Determinación del resultado del ejercicio", false],
  ["891", "Utilidad", true],
  ["892", "Pérdida", true],
];

export const DEFAULT_POSTING_RULES = {
  sale: { baseAccountCode: "7011", igvAccountCode: "40111", counterpartAccountCode: "1212" },
  purchase: { baseAccountCode: "6011", igvAccountCode: "40111", counterpartAccountCode: "4212" },
} as const;
