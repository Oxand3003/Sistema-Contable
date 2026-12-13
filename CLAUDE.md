# Notas para asistentes de código

- Next.js 16 (App Router, `proxy.ts` en vez de middleware, params/searchParams son Promises). Lee `node_modules/next/dist/docs/` ante dudas.
- Lógica de negocio en `src/modules/*/domain` (pura, con pruebas en Vitest) y `service.ts` (recibe `TenantContext`). No accedas a la BD desde componentes.
- Toda pantalla de empresa usa `companyPage()` / `requireCompany()` para el aislamiento entre inquilinos.
- Dinero en céntimos (`core/lib/money.ts`). Periodos `AAAAMM` (`core/lib/period.ts`).
- Cambios de esquema: editar `src/core/db/schema/*`, luego `npm run db:generate` y `npm run db:migrate`.
- Colores solo vía tokens de `src/app/globals.css` (claro y oscuro).
