import { NextResponse, type NextRequest } from "next/server";
import { getContext } from "@/core/auth/session";
import { requireCompany } from "@/core/tenancy/companies";
import { currentPeriod, isPeriod, periodLabel, periodRange } from "@/core/lib/period";
import { toCents } from "@/core/lib/money";
import { listDocuments, listEntries } from "@/modules/accounting/service";
import { movements, scopeRange } from "@/modules/reports/service";
import { DOC_TYPES } from "@/modules/accounting/domain/documents";
import { balanceSheet, incomeStatement, trialBalance } from "@/modules/accounting/domain/statements";
import { buildWorkbook, type Sheet } from "@/modules/reports/excel";

/** Exportación a Excel de registros, libros y reportes (RF11). */
export async function GET(req: NextRequest, { params }: { params: Promise<{ companyId: string; report: string }> }) {
  const ctx = await getContext();
  if (!ctx) return NextResponse.redirect(new URL("/ingresar", req.url));
  const { companyId, report } = await params;
  const company = await requireCompany(ctx, companyId);
  const p = req.nextUrl.searchParams.get("p");
  const period = isPeriod(p) ? p : currentPeriod();
  const scope = req.nextUrl.searchParams.get("alcance") === "anio" ? "year" : "month";
  const head = `${company.businessName} · RUC ${company.ruc}`;
  let sheet: Sheet;

  switch (report) {
    case "ventas":
    case "compras": {
      const kind = report === "ventas" ? "sale" : "purchase";
      const docs = await listDocuments(company, kind, period);
      const sg = (d: (typeof docs)[number]) => DOC_TYPES[d.docType]?.sign ?? 1;
      const rows = docs.map((d) => ({
        fecha: d.issueDate, tipo: d.docType, serie: d.series, numero: d.number, doc: d.counterpartyDoc, nombre: d.counterpartyName,
        base: sg(d) * toCents(d.taxableBase), igv: sg(d) * toCents(d.igv), nograv: sg(d) * toCents(d.nonTaxed), total: sg(d) * toCents(d.total),
        moneda: d.currency, tc: Number(d.exchangeRate),
      }));
      const sum = (k: "base" | "igv" | "nograv" | "total") => rows.reduce((a, r) => a + r[k], 0);
      sheet = {
        name: report, title: kind === "sale" ? "Registro de Ventas" : "Registro de Compras", subtitle: `${head} · ${periodLabel(period)}`,
        columns: [
          { header: "Fecha", key: "fecha", width: 12 }, { header: "Tipo", key: "tipo", width: 6 }, { header: "Serie", key: "serie", width: 8 },
          { header: "Número", key: "numero", width: 10 }, { header: "Doc. identidad", key: "doc", width: 14 }, { header: "Razón social", key: "nombre", width: 36 },
          { header: "Base imponible", key: "base", money: true }, { header: "IGV", key: "igv", money: true }, { header: "No gravado", key: "nograv", money: true },
          { header: "Total", key: "total", money: true }, { header: "Moneda", key: "moneda", width: 8 }, { header: "T.C.", key: "tc", width: 8 },
        ],
        rows, totals: { nombre: "TOTALES", base: sum("base"), igv: sum("igv"), nograv: sum("nograv"), total: sum("total") },
      };
      break;
    }
    case "diario": {
      const entries = await listEntries(company, period);
      const rows = entries.flatMap((e) => e.lines.map((l) => ({
        asiento: `${e.period}-${String(e.number).padStart(4, "0")}`, fecha: e.date, glosa: e.description, cuenta: l.code, denominacion: l.name, debe: l.debit, haber: l.credit,
      })));
      sheet = {
        name: "Libro Diario", title: "Libro Diario", subtitle: `${head} · ${periodLabel(period)}`,
        columns: [{ header: "Asiento", key: "asiento", width: 14 }, { header: "Fecha", key: "fecha", width: 12 }, { header: "Glosa", key: "glosa", width: 44 },
          { header: "Cuenta", key: "cuenta", width: 10 }, { header: "Denominación", key: "denominacion", width: 36 }, { header: "Debe", key: "debe", money: true }, { header: "Haber", key: "haber", money: true }],
        rows, totals: { glosa: "TOTALES", debe: rows.reduce((a, r) => a + r.debe, 0), haber: rows.reduce((a, r) => a + r.haber, 0) },
      };
      break;
    }
    case "mayor":
    case "balance": {
      const range = report === "mayor" ? periodRange(period) : scopeRange(period, scope);
      const tb = trialBalance(await movements(company, range.from, range.to));
      sheet = {
        name: report === "mayor" ? "Mayor" : "Balance", title: report === "mayor" ? "Libro Mayor (resumen)" : "Balance de comprobación",
        subtitle: `${head} · ${scope === "year" && report === "balance" ? `Enero a ${periodLabel(period)}` : periodLabel(period)}`,
        columns: [{ header: "Cuenta", key: "code", width: 10 }, { header: "Denominación", key: "name", width: 44 }, { header: "Debe", key: "debit", money: true },
          { header: "Haber", key: "credit", money: true }, { header: "Saldo deudor", key: "debitBalance", money: true }, { header: "Saldo acreedor", key: "creditBalance", money: true }],
        rows: tb.rows as unknown as Sheet["rows"], totals: { name: "TOTALES", ...tb.totals },
      };
      break;
    }
    case "resultados":
    case "situacion": {
      const range = report === "resultados" ? scopeRange(period, scope) : { from: null, to: periodRange(period).to };
      const mv = await movements(company, range.from, range.to);
      const rows: Sheet["rows"] = [];
      if (report === "resultados") {
        const r = incomeStatement(mv);
        for (const s of Object.values(r.sections)) {
          rows.push({ concepto: s.label, importe: s.amount });
          s.accounts?.forEach((a) => rows.push({ concepto: `    ${a.code} ${a.name}`, importe: a.amount }));
        }
        rows.push({ concepto: "Utilidad bruta", importe: r.grossProfit }, { concepto: "Utilidad operativa", importe: r.operatingProfit }, { concepto: "Resultado antes de impuestos", importe: r.netProfit });
      } else {
        const b = balanceSheet(mv);
        for (const s of [b.current, b.nonCurrent]) rows.push({ concepto: s.label, importe: s.amount });
        rows.push({ concepto: "TOTAL ACTIVO", importe: b.totalAssets }, { concepto: b.liabilities.label, importe: b.liabilities.amount },
          { concepto: b.equity.label, importe: b.equity.amount }, { concepto: "Resultado del ejercicio", importe: b.periodResult },
          { concepto: "TOTAL PASIVO Y PATRIMONIO", importe: b.totalLiabilities + b.totalEquity });
      }
      sheet = {
        name: report === "resultados" ? "Resultados" : "Situación", title: report === "resultados" ? "Estado de resultados" : "Estado de situación financiera",
        subtitle: `${head} · ${periodLabel(period)}`, columns: [{ header: "Concepto", key: "concepto", width: 50 }, { header: "Importe (S/)", key: "importe", money: true }], rows,
      };
      break;
    }
    default:
      return NextResponse.json({ error: "Reporte no disponible" }, { status: 404 });
  }

  const buf = await buildWorkbook([sheet]);
  return new NextResponse(buf, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${report}-${company.ruc}-${period}.xlsx"`,
    },
  });
}
