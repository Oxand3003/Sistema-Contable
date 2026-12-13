import "server-only";
import ExcelJS from "exceljs";

export interface Sheet {
  name: string;
  title: string;
  subtitle: string;
  columns: { header: string; key: string; width?: number; money?: boolean }[];
  rows: Record<string, string | number | null>[];
  totals?: Record<string, number | string>;
}

/** Genera un .xlsx con encabezado, formato numérico y fila de totales (RF11). */
export async function buildWorkbook(sheets: Sheet[]): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = process.env.NEXT_PUBLIC_APP_NAME || "Cuadra";
  for (const s of sheets) {
    const ws = wb.addWorksheet(s.name.slice(0, 31));
    ws.addRow([s.title]).font = { bold: true, size: 14 };
    ws.addRow([s.subtitle]).font = { color: { argb: "FF667085" } };
    ws.addRow([]);
    const header = ws.addRow(s.columns.map((c) => c.header));
    header.font = { bold: true, color: { argb: "FFFFFFFF" } };
    header.eachCell((cell) => (cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } }));
    for (const r of s.rows) ws.addRow(s.columns.map((c) => (c.money ? Number(r[c.key] ?? 0) / 100 : r[c.key])));
    if (s.totals) {
      const t = ws.addRow(s.columns.map((c) => (c.key in s.totals! ? (c.money ? Number(s.totals![c.key]) / 100 : s.totals![c.key]) : "")));
      t.font = { bold: true };
    }
    s.columns.forEach((c, i) => {
      const col = ws.getColumn(i + 1);
      col.width = c.width ?? (c.money ? 16 : 18);
      if (c.money) col.numFmt = "#,##0.00;[Red]-#,##0.00";
    });
    ws.views = [{ state: "frozen", ySplit: 4 }];
  }
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}
