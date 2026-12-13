import "server-only";
import { getDb } from "@/core/db/client";
import { quoteRequests } from "@/core/db/schema";

export async function createQuoteRequest(input: { name: string; ruc: string; email: string; phone: string; planCode?: string | null }) {
  const db = await getDb();
  await db.insert(quoteRequests).values({ ...input, planCode: input.planCode || null });
  // Fase 2: notificar por correo al equipo comercial (Resend / SES).
}
